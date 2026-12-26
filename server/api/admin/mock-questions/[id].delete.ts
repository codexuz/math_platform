import { eq } from 'drizzle-orm'

/** Deletes a question of a mock test with learners' answers to it; what they scored stays. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const [row] = await useDb().delete(schema.mockQuestions).where(eq(schema.mockQuestions.id, idParam(getRouterParam(event, 'id')))).returning({ mockId: schema.mockQuestions.mockId })
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return keepMockWhole(row.mockId)
})
