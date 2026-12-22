import { and, desc, eq, sql } from 'drizzle-orm'

/** A question to edit, with how often it was answered and what learners reported in it. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const db = useDb()
  const [q] = await db.select().from(schema.questions).where(eq(schema.questions.id, id))
  if (!q) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const [{ answers } = { answers: 0 }] = await db.select({ answers: sql<number>`count(*)::int` }).from(schema.answers).where(eq(schema.answers.questionId, id))
  // Open student reports (the flag in the feedback banner), newest first.
  const reports = await db.select({ reason: schema.questionReports.reason, note: schema.questionReports.note, createdAt: schema.questionReports.createdAt })
    .from(schema.questionReports)
    .where(and(eq(schema.questionReports.questionId, id), eq(schema.questionReports.resolved, false)))
    .orderBy(desc(schema.questionReports.createdAt)).limit(50)
  return { ...q, answers, reports: reports.map(r => ({ ...r, createdAt: r.createdAt.toISOString() })) }
})
