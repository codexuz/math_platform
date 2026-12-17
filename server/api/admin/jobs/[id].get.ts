import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const [job] = await useDb().select({
    id: schema.jobs.id, type: schema.jobs.type, status: schema.jobs.status, progress: schema.jobs.progress,
    result: schema.jobs.result, error: schema.jobs.error, attempts: schema.jobs.attempts,
    createdAt: schema.jobs.createdAt, finishedAt: schema.jobs.finishedAt
  }).from(schema.jobs).where(eq(schema.jobs.id, id))
  if (!job) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return job
})
