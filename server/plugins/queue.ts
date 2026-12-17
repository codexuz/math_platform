import { mediaProcess } from '../jobs/media'
import { testsGenerate } from '../jobs/tests'
import { questionsImport } from '../jobs/import'
import { aiGenerate } from '../jobs/ai'

/** Registers the job types and, unless QUEUE_WORKER=false, starts working through the queue. */
export default defineNitroPlugin((nitro) => {
  registerJobs([mediaProcess, testsGenerate, questionsImport, aiGenerate])
  if (import.meta.prerender || process.env.QUEUE_WORKER === 'false') return
  // Give the server a moment to come up (and the database to be reachable) first.
  setTimeout(() => {
    startWorker().catch(e => console.error('[queue] worker did not start:', e instanceof Error ? e.message : e))
    pruneJobs().catch(() => {})
  }, 1000)
  nitro.hooks.hook('close', () => stopWorker())
})
