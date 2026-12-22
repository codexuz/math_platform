import { mediaProcess } from '../jobs/media'
import { questionsImport } from '../jobs/import'
import { aiGenerate } from '../jobs/ai'
import { aiCourse } from '../jobs/course'

/** Registers the job types and, unless QUEUE_WORKER=false, starts working through the queue. */
export default defineNitroPlugin((nitro) => {
  registerJobs([mediaProcess, questionsImport, aiGenerate, aiCourse])
  if (import.meta.prerender || process.env.QUEUE_WORKER === 'false') return
  // Give the server a moment to come up (and the database to be reachable) first.
  setTimeout(() => {
    startWorker().catch(e => console.error('[queue] worker did not start:', e instanceof Error ? e.message : e))
    pruneJobs().catch(() => {})
  }, 1000)
  // Old finished jobs and old usage events are cleared once a day too.
  const daily = setInterval(() => pruneJobs().catch(() => {}), 86400_000)
  daily.unref?.()
  nitro.hooks.hook('close', () => {
    clearInterval(daily)
    return stopWorker()
  })
})
