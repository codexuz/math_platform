import { z } from 'zod'

const Body = z.object({ /** Reads a language again where another voice than its present one recorded it. */ redo: LangCode.optional() })

/** Starts recording what is missing. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const { redo } = await readValid(event, Body)
  const running = await speechJob()
  if (running && !redo) return { jobId: running }
  return { jobId: (await enqueue('speech.record', redo ? { redo } : {}, user.id)).id }
})
