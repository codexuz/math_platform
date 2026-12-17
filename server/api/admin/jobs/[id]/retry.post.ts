import { and, eq } from 'drizzle-orm'

/** Puts a failed job back in the queue. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const [job] = await useDb().update(schema.jobs).set({ status: 'queued', progress: 0, error: null, finishedAt: null })
    .where(and(eq(schema.jobs.id, id), eq(schema.jobs.status, 'failed'))).returning({ id: schema.jobs.id })
  if (!job) throw createError({ statusCode: 409, statusMessage: 'Only failed jobs can be retried.' })
  await dispatch(id)
  return { ok: true }
})
