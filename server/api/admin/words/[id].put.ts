import { eq } from 'drizzle-orm'

/** Saves a word. Its key stays: lessons and learners' reviews name the word by it. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { key: _, ...body } = await readValid(event, WordBody)
  const [row] = await useDb().update(schema.words).set(body).where(eq(schema.words.id, id)).returning({ id: schema.words.id })
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  void queueSpeech()
  return row
})
