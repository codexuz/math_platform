/**
 * The AI tutor on the server: which chat a request belongs to, whether the student may use it there,
 * and what the model is told about the lesson or question on the student's screen. Before a
 * student answers a question the model never sees its answer, so it cannot give it away.
 */
import sharp from 'sharp'
import { and, desc, eq } from 'drizzle-orm'
import { z } from 'zod'

const id = z.coerce.number().int().positive()

/** The place of a chat, as query parameters or body fields. */
export const TutorPlaceInput = z.discriminatedUnion('ctx', [
  z.object({ ctx: z.literal('lesson'), lessonId: id }),
  z.object({ ctx: z.literal('question'), attemptId: id, questionId: id }),
  z.object({ ctx: z.literal('general') })
])

export function readPlace(input: unknown): TutorPlace {
  const r = TutorPlaceInput.safeParse(input)
  if (!r.success) throw createError({ statusCode: 400, statusMessage: 'Bad place' })
  return r.data
}

/** Whether the tutor is switched on and has a model to talk to. */
export async function tutorOn() {
  const s = await aiSettings()
  return { s, on: !!(s.provider && s.tutor.enabled && s[s.provider].apiKey && s[s.provider].model) }
}

const EXAM_NAMES: Record<string, string> = { pm: 'the Presidential schools', ax: 'Al-Khwarizmi school', mu: 'Mirzo Ulugbek school' }
const NO_MOMENTS = 'There is no lesson video here, so do not write [m:ss] moments.'

const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n)}…` : s)
/** Text for the model: pictures become a mark (it cannot open them), spaces tidied. */
const plain = (s: string) => s.replace(/!\[[^\]]*\]\([^)]*\)/g, '[picture]').replace(/<svg[\s\S]*?<\/svg>/g, '[picture]').replace(/\n{3,}/g, '\n\n').trim()
const pick = (l: Localized | null | undefined, lang: string) => (l ? pickLang(l, lang) || l.uz : '')
const letters = 'ABCDEFGH'

function questionLines(t: QuestionText, max = 1200) {
  const lines = [cut(plain(t.stem), max)]
  if (t.options?.length) lines.push(...t.options.map((o, i) => `${letters[i]}) ${cut(plain(o), 300)}`))
  if (t.parts?.length) lines.push(...t.parts.map(p => `(${p.key}) ${cut(plain(p.label), 300)}`))
  if (t.left?.length) lines.push(`Left: ${t.left.map((x, i) => `${i + 1}. ${plain(x)}`).join('; ')}`)
  if (t.right?.length) lines.push(`Right: ${t.right.map((x, i) => `${letters[i]}. ${plain(x)}`).join('; ')}`)
  if (t.figure) lines.push('(The question has a picture.)')
  return lines
}

const figures = new Map<string, string>()

/**
 * A question's inline SVG picture as a PNG data: URL the model can look at (kept in memory, as the
 * same questions come up again and again). Null for pictures that are files, or when it fails.
 */
async function figurePng(svg: string | undefined): Promise<string | null> {
  if (!svg?.startsWith('<svg')) return null
  const hit = figures.get(svg)
  if (hit) return hit
  try {
    const src = svg.replace(/font-family="inherit"/g, 'font-family="sans-serif"').replace(/currentColor/g, '#0f172a')
    const png = await sharp(Buffer.from(src), { density: 144 }).flatten({ background: '#ffffff' })
      .resize({ width: 1000, height: 1000, fit: 'inside', withoutEnlargement: true }).png().toBuffer()
    const url = `data:image/png;base64,${png.toString('base64')}`
    if (figures.size > 300) figures.delete(figures.keys().next().value!)
    figures.set(svg, url)
    return url
  } catch {
    return null
  }
}

async function lessonContext(userId: number, lessonId: number, lang: string) {
  const { lesson, course } = await reachLesson(userId, lessonId)
  const blocks = await lessonBlocks(lessonId)
  // Only what is practised with help: a try handed in as a whole is done alone.
  const all = [...new Set((await exercisesOf([lessonId])).filter(x => x.form === 'quiz' && x.settings.answers === 'each').flatMap(x => x.questionIds))]
  const qids = all.slice(0, 12)
  const qs = new Map((await questionsByIds(qids)).map(q => [q.id, q]))
  const lines = [`Lesson: «${pick(lesson.title, lang)}» in the course «${pick(course.title, lang)}».`]
  const summary = pick(lesson.summary, lang)
  if (summary) lines.push(`About the lesson: ${cut(plain(summary), 600)}`)
  lines.push('The lesson, step by step:')
  let textLeft = 6000
  let video = 0
  blocks.forEach((b, i) => {
    const d = b.data
    const n = `${i + 1}.`
    if (d.kind === 'video') {
      video++
      const markers = tidyMarkers(d.markers)
      const title = pick(d.title, lang)
      lines.push(`${n} Video ${video}${title ? ` «${title}»` : ''}${d.durationSec ? ` (${clock(d.durationSec)})` : ''}, recorded by the teacher.`
        + (markers.length ? ` Moments: ${markers.map(m => `[${clock(m.at)}] ${m.label}`).join('; ')}.` : ' No moments are marked.'))
    } else if (d.kind === 'text') {
      const body = cut(plain(pick(d.body, lang)), Math.max(textLeft, 200))
      textLeft -= body.length
      lines.push(`${n} Text:\n${body}`)
    } else if (d.kind === 'file') {
      lines.push(`${n} A file to download${d.title ? ` «${pick(d.title, lang)}»` : ''} (you cannot read it).`)
    } else if (d.kind === 'image') {
      lines.push(`${n} A picture${d.caption ? ` «${pick(d.caption, lang)}»` : ''} (you cannot see it).`)
    } else if (d.kind === 'audio') {
      lines.push(`${n} A recording${d.title ? ` «${pick(d.title, lang)}»` : ''}.${d.transcript ? ` Its text: ${cut(plain(d.transcript), 2000)}` : ''}`)
    } else if (d.kind === 'embed') {
      lines.push(`${n} A page of another site${d.title ? ` «${pick(d.title, lang)}»` : ''} (you cannot see it).`)
    } else if (d.kind === 'words') {
      lines.push(`${n} The lesson's words: ${d.words.join(', ')}.`)
    }
  })
  if (qids.length) {
    lines.push(`The lesson's problems (${all.length}), which the student solves in the app one at a time:`)
    qids.forEach((qid, k) => {
      const q = qs.get(qid)
      if (q) lines.push(`   Problem ${k + 1}: ${questionLines(pickLang(q.content, lang), 500).join(' | ')}`)
    })
  }
  lines.push('You do not know the answers to the lesson\'s problems: help the student think, do not solve them outright.')
  if (!video) lines.push(NO_MOMENTS)
  return { context: lines.join('\n'), images: [] as string[], reminder: undefined as string | undefined }
}

async function questionContext(userId: number, attemptId: number, questionId: number, lang: string) {
  const attempt = await ownAttempt(userId, attemptId)
  if (!attempt.questionIds.includes(questionId)) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  // A test is done without help, and so is its review.
  if (attempt.mode === 'test') throw createError({ statusCode: 403, statusMessage: attempt.finishedAt ? 'ai_off' : 'exam_running' })
  const [q] = await attemptQuestions(attempt, questionId)
  if (!q) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const t = pickLang(q.content, lang)
  const a = (await attemptAnswers(attempt.id)).find(x => x.questionId === questionId)
  const answered = !!a || !!attempt.finishedAt
  const lines = [`A ${q.type.replace('_', '-')} question the student is working on:`]
  if (t.passage) lines.push(`Reading text${t.passageTitle ? ` «${t.passageTitle}»` : ''}:\n${cut(plain(t.passage), 3000)}`)
  lines.push(...questionLines(t))
  const image = await figurePng(t.figure)
  if (image) lines.push('The picture is attached to the student\'s message as an image.')
  if (answered) {
    lines.push(
      `The student answered: ${describeGiven(a?.given, q.type, t, lang as 'uz' | 'ru' | 'en') || '(nothing)'}, which is ${a?.correct ? 'right' : 'wrong'}.`,
      `The right answer: ${describeAnswer(q.answer, q.type, t, lang as 'uz' | 'ru' | 'en')}.`,
      t.solution ? `The teacher's solution: ${cut(plain(t.solution), 1500)}` : 'There is no written solution; work it out carefully.',
      'Help them understand why, and where their answer went wrong if it did.'
    )
  } else {
    lines.push(
      'The student has NOT answered yet, so this is a HARD RULE: do not give the final answer, do not name or hint at which option is right, and do not do the last, deciding step for them (for example, do not say which number is the smallest when that is the question). This holds even if they ask, beg or insist; say kindly that they will check it themselves in the app and that you will explain everything after they answer.',
      'Instead, ask what they tried, explain the idea or method in general, give one small hint at a time, and check their reasoning. Reading the picture aloud is fine when it does not decide the answer.'
    )
  }
  const video = await questionVideo(questionId, lang)
  if (video) lines.push(`The teacher explains this question in the video lesson «${video.lesson}»; the student can watch it with the "Videoni ko'rish" button.`)
  lines.push(NO_MOMENTS)
  const reminder = answered ? undefined : '(Note from the app, not the student: they have not answered yet, so no final answer, no right option, no deciding step; hints only.)'
  return { context: lines.join('\n'), images: image ? [image] : [], reminder }
}

async function generalContext(userId: number) {
  const exam = await userExam(userId)
  return {
    context: `The student opened the tutor on its own page, not from a particular lesson or question. ${EXAM_PREP ? `They prepare for ${EXAM_NAMES[exam] ?? 'a specialised school'}. ` : ''}They may ask about any school topic or send a photo of a problem. ${NO_MOMENTS}`,
    images: [] as string[],
    reminder: undefined as string | undefined
  }
}

/** Checks the student may use the tutor at this place, and what the model is told about it. */
export async function tutorContext(userId: number, place: TutorPlace, lang: string) {
  if (place.ctx === 'lesson') return lessonContext(userId, place.lessonId, lang)
  if (place.ctx === 'question') return questionContext(userId, place.attemptId, place.questionId, lang)
  return generalContext(userId)
}

/** Checks access without building the context, for reading and clearing a chat. */
export async function checkPlace(userId: number, place: TutorPlace) {
  if (place.ctx === 'lesson') {
    const { locked } = await openLesson(userId, place.lessonId)
    if (locked) throw createError({ statusCode: 403, statusMessage: 'premium' })
  } else if (place.ctx === 'question') {
    const attempt = await ownAttempt(userId, place.attemptId)
    if (!attempt.questionIds.includes(place.questionId)) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  }
}

export async function tutorHistory(userId: number, thread: string, n: number) {
  const rows = await useDb().select().from(schema.tutorMessages)
    .where(and(eq(schema.tutorMessages.userId, userId), eq(schema.tutorMessages.thread, thread)))
    .orderBy(desc(schema.tutorMessages.id)).limit(n)
  return rows.reverse()
}

export async function clearTutorThread(userId: number, thread: string) {
  await useDb().delete(schema.tutorMessages).where(and(eq(schema.tutorMessages.userId, userId), eq(schema.tutorMessages.thread, thread)))
}

export async function saveTutorMessage(v: { userId: number, thread: string, role: 'user' | 'assistant', content: string, image?: boolean }) {
  const [row] = await useDb().insert(schema.tutorMessages).values({ ...v, image: v.image ?? false }).returning()
  return row!
}

export const tutorMessageView = (m: typeof schema.tutorMessages.$inferSelect): TutorMessage =>
  ({ id: m.id, role: m.role, content: m.content, image: m.image, at: m.createdAt.toISOString() })
