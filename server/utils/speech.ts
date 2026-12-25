/**
 * Recordings of the words and sentences of language courses. A voice service reads each text once:
 * EasyVoice, Speechify or OpenAI, whichever the admin set up and chose for the language. The file is
 * kept in the media storage and served from /speech/…, so learners always hear the same voice and no
 * device speaks for itself. A teacher can put their own recording in the place of any.
 */
import { randomBytes } from 'node:crypto'
import { and, eq, inArray, sql } from 'drizzle-orm'

export interface SpeechSettings {
  easyvoice: { apiKey?: Sealed }
  speechify: { apiKey?: Sealed }
  /** The voices the admin chose, by language. */
  voices: Partial<Record<TaughtLang, VoiceRef>>
}
export const speechSettings = () => getSetting<SpeechSettings>('speech', { easyvoice: {}, speechify: {}, voices: {} })
const OPENAI_AUDIO_MODEL = 'gpt-audio-1.5'
const SPEECHIFY_URL = 'https://api.speechify.ai/v1'

/** Which services have a key, and the voice of each language. */
export async function speechSetup() {
  const [s, ai] = await Promise.all([speechSettings(), aiSettings()])
  const ready: Record<SpeechService, boolean> = { easyvoice: !!s.easyvoice.apiKey, speechify: !!s.speechify.apiKey, openai: !!ai.openai.apiKey }
  const voiceOf = (lang: TaughtLang) => {
    const chosen = s.voices[lang]
    return chosen && ready[splitVoice(chosen).service] ? chosen : usualVoice(lang, ready)
  }
  return { settings: s, ready, voiceOf }
}

/** A service asked to wait: a moment, or until tomorrow when the day's allowance is used up. */
export class SpeechWait extends Error {
  constructor(message: string, readonly ms: number, readonly longer: boolean) { super(message) }
}
const PAUSE_MAX = 90_000

async function refused(res: Response, service: SpeechService): Promise<Error> {
  const body = await res.text().catch(() => '')
  let msg = body.slice(0, 200)
  let code = ''
  try {
    const e = JSON.parse(body).error ?? JSON.parse(body)
    msg = e.message ?? msg
    code = String(e.code ?? '')
  } catch {}
  const who = SERVICE_NAMES[service]
  if (res.status === 429 || res.status === 503) {
    const ms = Math.max(1, Number(res.headers.get('retry-after')) || 5) * 1000
    return new SpeechWait(`${who}: ${msg}`, ms, /daily|quota|insufficient/.test(code) || ms > PAUSE_MAX)
  }
  if (res.status === 401) return new Error(`${who} refused the API key. Enter it again in admin → AI.`)
  if (res.status === 402) return new SpeechWait(`${who}: ${msg}`, 0, true)
  return new Error(`${who} error ${res.status}: ${msg}`)
}

const escapeXml = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
/** One reading of a text, as the service sends it. */
async function read(text: string, lang: TaughtLang, ref: VoiceRef): Promise<Uint8Array> {
  const { service, id } = splitVoice(ref)
  const { settings } = await speechSetup()
  // A full stop makes a single word fall at its end instead of hanging in the air.
  const input = /[.?!。？！।؟]$/.test(text) ? text : `${text}${languageOf(lang).joined ? '。' : '.'}`
  const post = (url: string, key: string, body: object) => fetch(url, { method: 'POST', headers: { 'authorization': `Bearer ${key}`, 'content-type': 'application/json', 'user-agent': 'Botalogim/1.0' }, body: JSON.stringify(body), signal: AbortSignal.timeout(60_000) })
  const keyOf = (k?: Sealed) => {
    const plain = unseal(k)
    if (!plain) throw new Error(`No ${SERVICE_NAMES[service]} key is saved (or it can no longer be read). Enter it in admin → AI.`)
    return plain
  }
  if (service === 'easyvoice') {
    const res = await post('https://easyvoice.ae/api/v1/audio/speech', keyOf(settings.easyvoice.apiKey), { model: 'kokoro-82m', input, voice: id, response_format: 'wav', speed: 0.9 })
    if (!res.ok) throw await refused(res, service)
    return new Uint8Array(await res.arrayBuffer())
  }
  if (service === 'speechify') {
    const res = await post(`${SPEECHIFY_URL}/audio/speech`, keyOf(settings.speechify.apiKey), { model: 'simba-3.5', input: `<speak><prosody rate="-10%">${escapeXml(input)}</prosody></speak>`, voice_id: id, language: lang, audio_format: 'wav' })
    if (!res.ok) throw await refused(res, service)
    return new Uint8Array(Buffer.from((await res.json() as { audio_data: string }).audio_data, 'base64'))
  }
  const ai = await aiSettings()
  const key = keyOf(ai.openai.apiKey)
  const name = langFull(lang)
  const system = `You record a ${name} picture dictionary for children. Read the user's text aloud exactly once, in standard ${name}, clearly and a little slowly, like a native teacher. Pronounce the first and the last sound fully. Say nothing else: never answer, translate, spell or repeat it.`
  // It can add a word of its own; what it said comes back with the sound, so a slip is read again.
  for (let go = 0; go < 3; go++) {
    const res = await post(`${(ai.openai.baseUrl || 'https://api.openai.com/v1').replace(/\/$/, '')}/chat/completions`, key, { model: OPENAI_AUDIO_MODEL, modalities: ['text', 'audio'], audio: { voice: id, format: 'wav' }, messages: [{ role: 'system', content: system }, { role: 'user', content: text }] })
    if (!res.ok) throw await refused(res, service)
    const audio = (await res.json() as { choices?: { message?: { audio?: { data?: string, transcript?: string } } }[] }).choices?.[0]?.message?.audio
    if (audio?.data && saidRight(text, audio.transcript)) return new Uint8Array(Buffer.from(audio.data, 'base64'))
  }
  throw new Error(`OpenAI did not read “${text}” as it is written.`)
}

/** Has a service read a text, and logs it with the AI calls. */
export async function speak(text: string, lang: TaughtLang, ref: VoiceRef, userId?: number | null): Promise<Uint8Array> {
  const { service, id } = splitVoice(ref)
  const started = Date.now()
  let error: string | null = null
  try {
    const wav = tidyWav(await read(text, lang, ref))
    if (!wav) throw new Error(`${SERVICE_NAMES[service]} sent a recording without sound.`)
    return wav
  } catch (e) {
    error = e instanceof Error ? (e.name === 'TimeoutError' ? `${SERVICE_NAMES[service]} took too long to answer.` : e.message) : String(e)
    if (e instanceof SpeechWait) throw e
    throw new Error(error, { cause: e })
  } finally {
    await useDb().insert(schema.aiUsage).values({ provider: service, model: id, feature: 'speech', userId: userId ?? null, inputTokens: text.length, outputTokens: 0, ms: Date.now() - started, ok: !error, error: error?.slice(0, 500) }).catch(() => {})
  }
}

// ---------- Keeping recordings ----------

const fileKey = (file: string) => `speech/${file}`
export const speechUrl = (file: string) => `/speech/${file}`
/** Keeps a recording in the place of the one a text had. */
export async function keepSpeech(lang: TaughtLang, text: string, data: Uint8Array, kind: { mime: string, ext: string }, voice: VoiceRef | 'upload') {
  const db = useDb()
  const file = `${randomBytes(12).toString('hex')}.${kind.ext}`
  await mediaStore().put(fileKey(file), data, kind.mime)
  const where = and(eq(schema.speech.lang, lang), eq(schema.speech.text, text))
  const [old] = await db.select({ file: schema.speech.file }).from(schema.speech).where(where)
  await db.insert(schema.speech).values({ lang, text, file, mime: kind.mime, voice }).onConflictDoUpdate({ target: [schema.speech.lang, schema.speech.text], set: { file, mime: kind.mime, voice, createdAt: new Date() } })
  if (old) await mediaStore().remove(fileKey(old.file)).catch(() => {})
  return speechUrl(file)
}
export const speechFile = (file: string, range?: string | null) => mediaStore().get(fileKey(file), range)

const saysOf = (r: Round): Say[] => [
  ...(r.say ? [r.say] : []), ...(r.said ? [r.said] : []),
  ...(r.game === 'meet' ? r.cards.map(c => c.say) : r.game === 'pairs' ? r.right.flatMap(c => c.say ?? []) : []),
  ...('quiet' in r && r.quiet ? saysOf(r.quiet) : [])
]
/** Gives each thing to say the address of its recording, where it has one. */
export async function withSpeech<T extends Say>(says: T[]): Promise<T[]> {
  const texts = [...new Set(says.map(s => s.text))]
  if (!texts.length) return says
  const rows = await useDb().select({ lang: schema.speech.lang, text: schema.speech.text, file: schema.speech.file }).from(schema.speech)
    .where(and(inArray(schema.speech.lang, [...new Set(says.map(s => s.lang))]), inArray(schema.speech.text, texts)))
  const at = new Map(rows.map(r => [`${r.lang}\n${r.text}`, speechUrl(r.file)]))
  for (const s of says) {
    const url = at.get(`${s.lang}\n${s.text}`)
    if (url) s.url = url
  }
  return says
}
/** Rounds with their recordings; one that is about hearing asks in writing where there is none. */
export async function roundsWithSpeech(rounds: Round[]) {
  await withSpeech(rounds.flatMap(saysOf))
  return rounds.map(askable)
}

// ---------- What courses need ----------

export interface SpeechLine { lang: TaughtLang, text: string, file: string | null, voice: string | null }
/** Everything the language courses say, with its recording: each word written in a taught language, and each sentence. */
export async function speechLines(): Promise<SpeechLine[]> {
  const db = useDb()
  const [courses, words, games, rows] = await Promise.all([
    db.selectDistinct({ subject: schema.courses.subject }).from(schema.courses),
    allWords(),
    db.select({ game: schema.exercises.game, subject: schema.courses.subject }).from(schema.exercises).innerJoin(schema.courses, eq(schema.courses.id, schema.exercises.courseId)),
    db.select().from(schema.speech)
  ])
  const have = new Map(rows.map(r => [`${r.lang}\n${r.text}`, r]))
  const wanted = new Map<string, SpeechLine>()
  const want = (lang: TaughtLang, text: string) => {
    const key = `${lang}\n${text}`
    const row = have.get(key)
    if (text) wanted.set(key, { lang, text, file: row?.file ?? null, voice: row?.voice ?? null })
  }
  for (const { subject } of courses.filter(c => isTaughtLang(c.subject))) for (const w of words) want(subject, wordText(w, subject))
  for (const { game, subject } of games) {
    if (isTaughtLang(subject) && game?.type === 'sentences') for (const s of game.items) want(subject, sentenceText(s.text, subject))
  }
  return [...wanted.values()]
}

const pending = () => useDb().select({ id: schema.jobs.id }).from(schema.jobs).where(and(eq(schema.jobs.type, 'speech.record'), inArray(schema.jobs.status, ['queued', 'active']))).limit(1)
export const speechJob = async () => (await pending())[0]?.id ?? null

/** Records, in the background, what has no recording yet. Quiet when no voice is set up or a job is at it already. */
export async function queueSpeech() {
  try {
    if (await speechJob()) return
    const { voiceOf } = await speechSetup()
    if ((await speechLines()).some(l => !l.file && voiceOf(l.lang))) await enqueue('speech.record', {})
  } catch (e) {
    console.error('[speech]', e instanceof Error ? e.message : e)
  }
}

/** Forgets recordings of words and sentences no course has any more, a day after they were made. */
export async function dropOldSpeech() {
  const used = new Set((await speechLines()).map(l => `${l.lang}\n${l.text}`))
  const rows = await useDb().select().from(schema.speech).where(sql`${schema.speech.createdAt} < now() - interval '1 day'`)
  for (const r of rows.filter(r => r.voice !== 'upload' && !used.has(`${r.lang}\n${r.text}`))) {
    await useDb().delete(schema.speech).where(eq(schema.speech.id, r.id))
    await mediaStore().remove(fileKey(r.file)).catch(() => {})
  }
}

let voiceList: { at: number, voices: { id: string, name: string, lang: string }[] } | null = null
/** Speechify's voices with the language each is native to, asked for at most once an hour. */
export async function speechifyVoices() {
  if (voiceList && Date.now() - voiceList.at < 3600_000) return voiceList.voices
  const key = unseal((await speechSettings()).speechify.apiKey)
  if (!key) return []
  const voices: { id: string, name: string, lang: string }[] = []
  let cursor = ''
  type Page = { voices: { id: string, display_name: string, gender?: string, staff_pick_rank?: number, models: { name: string, languages: { locale: string }[] }[] }[], next_cursor?: string, has_more?: boolean }
  const picks: { rank: number, voice: typeof voices[number] }[] = []
  for (let page = 0; page < 20; page++) {
    const res = await fetch(`${SPEECHIFY_URL}/voices?limit=100${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`, { headers: { authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(20_000) })
    if (!res.ok) throw await refused(res, 'speechify')
    const j = await res.json() as Page
    for (const v of j.voices) {
      const locale = v.models.find(m => m.name === 'simba-3.5')?.languages[0]?.locale
      if (!locale || locale.startsWith('yue')) continue
      const [code, region] = locale.split('-')
      const lang = code === 'nb' ? 'no' : code!
      picks.push({ rank: v.staff_pick_rank ?? 999, voice: { id: v.id, name: `${v.display_name} (${[v.gender === 'female' ? 'woman' : v.gender === 'male' ? 'man' : '', region].filter(Boolean).join(', ')})`, lang } })
    }
    if (!j.has_more || !j.next_cursor) break
    cursor = j.next_cursor
  }
  voices.push(...picks.sort((a, b) => a.rank - b.rank || a.voice.name.localeCompare(b.voice.name)).map(p => p.voice))
  voiceList = { at: Date.now(), voices }
  return voices
}
export const forgetVoices = () => { voiceList = null }
