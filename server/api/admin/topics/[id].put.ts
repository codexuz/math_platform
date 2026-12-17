import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const body = await readValid(event, TopicBody)
  if (body.parentId === id) throw createError({ statusCode: 400, statusMessage: 'A topic cannot sit inside itself.' })
  try {
    await useDb().update(schema.topics).set(body).where(eq(schema.topics.id, id))
  } catch {
    throw createError({ statusCode: 409, statusMessage: 'That slug is taken.' })
  }
  return { ok: true }
})
