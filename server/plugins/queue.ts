import { mediaProcess } from '../jobs/media'
import { questionsImport } from '../jobs/import'
import { aiGenerate } from '../jobs/ai'
import { aiCourse } from '../jobs/course'
import { speechRecord } from '../jobs/speech'
import { aiMark } from '../jobs/mark'

/** Registers the job types and, unless QUEUE_WORKER=false, starts working through the queue. */
export default defineNitroPlugin((nitro) => {
  registerJobs([mediaProcess, questionsImport, aiGenerate, aiCourse, speechRecord, aiMark])
  if (import.meta.prerender || process.env.QUEUE_WORKER === 'false') return
  // Give the server a moment to come up (and the database to be reachable) first.
  setTimeout(() => {
    startWorker().catch(e => console.error('[queue] worker did not start:', e instanceof Error ? e.message : e))
    pruneJobs().catch(() => {})
    void queueSpeech()
  }, 1000)
  // Words a voice service had no allowance left for are asked for again.
  const voices = setInterval(() => void queueSpeech(), 4 * 3600_000)
  voices.unref?.()
  // Old finished jobs and old usage events are cleared once a day too.
  const daily = setInterval(() => {
    pruneJobs().catch(() => {})
    dropOldSpeech().catch(() => {})
  }, 86400_000)
  daily.unref?.()
  nitro.hooks.hook('close', () => {
    clearInterval(daily)
    clearInterval(voices)
    return stopWorker()
  })
})
