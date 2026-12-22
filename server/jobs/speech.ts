export interface SpeechJob extends Record<string, unknown> {
  /** Also reads again what another voice of this language recorded; uploads stay. */
  redo?: TaughtLang
}
/** How many texts a service reads at once: EasyVoice's free plan allows twenty a minute, Speechify's one a second. */
const AT_ONCE: Record<SpeechService, number> = { easyvoice: 1, speechify: 2, openai: 4 }
const GAP: Record<SpeechService, number> = { easyvoice: 3200, speechify: 1000, openai: 0 }
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

/**
 * Records every word and sentence of the language courses that has no recording yet. What is added
 * while it works is taken along. A service that says the day is used up is left for later: the
 * queue plugin asks again every few hours.
 */
export const speechRecord = defineJob<SpeechJob>('speech.record', async ({ data, progress }) => {
  const { voiceOf } = await speechSetup()
  const tried = new Set<string>()
  const failed: string[] = []
  const paused: Partial<Record<SpeechService, string>> = {}
  let recorded = 0
  let errorsInRow = 0
  for (;;) {
    const todo = (await speechLines()).flatMap((l) => {
      const voice = voiceOf(l.lang)
      const again = l.file && data.redo === l.lang && l.voice !== 'upload' && l.voice !== voice
      return voice && (!l.file || again) && !tried.has(`${l.lang}\n${l.text}`) && !paused[splitVoice(voice).service] ? [{ ...l, voice }] : []
    })
    if (!todo.length) break
    const total = recorded + failed.length + todo.length
    await Promise.all(SPEECH_SERVICES.map((service) => {
      const mine = todo.filter(l => splitVoice(l.voice).service === service)
      return Promise.all(Array.from({ length: AT_ONCE[service] }, async () => {
        for (let line = mine.shift(); line && !paused[service]; line = mine.shift()) {
          const started = Date.now()
          try {
            await keepSpeech(line.lang, line.text, await speak(line.text, line.lang, line.voice), { mime: 'audio/wav', ext: 'wav' }, line.voice)
            recorded++
            errorsInRow = 0
          } catch (e) {
            const reason = e instanceof Error ? e.message : String(e)
            if (e instanceof SpeechWait) {
              if (e.longer) paused[service] = reason
              else mine.unshift(line)
              if (!e.longer) await sleep(e.ms + 500)
              continue
            }
            failed.push(`${line.text}: ${reason}`.slice(0, 200))
            // A service that refuses everything is not asked for hundreds of words in vain.
            if (++errorsInRow >= 5) paused[service] = reason
          }
          tried.add(`${line.lang}\n${line.text}`)
          await progress(((recorded + failed.length) / total) * 99)
          await sleep(Math.max(0, GAP[service] - (Date.now() - started)))
        }
      }))
    }))
  }
  if (!recorded && (failed.length || Object.keys(paused).length)) throw new Error(failed[0] ?? Object.values(paused)[0])
  return { recorded, failed: failed.slice(0, 20), ...(Object.keys(paused).length ? { later: Object.values(paused) } : {}) }
})
