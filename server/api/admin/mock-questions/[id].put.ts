import { eq } from 'drizzle-orm'

/** Saves a question of a mock test where it stands. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const body = await readValid(event, QuestionBody)
  assertMockQuestion(body)
  const [row] = await useDb().update(schema.mockQuestions).set({ ...body, updatedAt: new Date() }).where(eq(schema.mockQuestions.id, id)).returning({ id: schema.mockQuestions.id })
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return row
})
