import { eq, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const db = useDb()
  const [q] = await db.select().from(schema.questions).where(eq(schema.questions.id, id))
  if (!q) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const [{ answers } = { answers: 0 }] = await db.select({ answers: sql<number>`count(*)::int` }).from(schema.answers).where(eq(schema.answers.questionId, id))
  const inTests = await db.select({ id: schema.tests.id, title: schema.tests.title }).from(schema.tests).where(sql`${id} = any(${schema.tests.questionIds})`)
  return { ...q, answers, inTests }
})
