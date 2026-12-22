import { eq } from 'drizzle-orm'

/** Saves a question where it stands. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const body = await readValid(event, QuestionBody)
  assertQuestion(body)
  const [row] = await useDb().update(schema.questions).set({ ...body, updatedAt: new Date() }).where(eq(schema.questions.id, id)).returning({ id: schema.questions.id })
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return row
})
