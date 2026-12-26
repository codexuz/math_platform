import { eq, sql } from 'drizzle-orm'

/** A question of a mock test to edit, with how often it was answered. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const db = useDb()
  const [q] = await db.select().from(schema.mockQuestions).where(eq(schema.mockQuestions.id, id))
  if (!q) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const [{ answers } = { answers: 0 }] = await db.select({ answers: sql<number>`count(*)::int` }).from(schema.mockAnswers).where(eq(schema.mockAnswers.questionId, id))
  return { ...q, answers, reports: [] }
})
