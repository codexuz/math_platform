import { and, desc, eq, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const db = useDb()
  const [q] = await db.select().from(schema.questions).where(eq(schema.questions.id, id))
  if (!q) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const [{ answers } = { answers: 0 }] = await db.select({ answers: sql<number>`count(*)::int` }).from(schema.answers).where(eq(schema.answers.questionId, id))
  const usedIn = await db.select({ id: schema.lessons.id, courseId: schema.lessons.courseId, title: sql<string>`${schema.lessons.title}->>'uz'` }).from(schema.lessons)
    .where(sql`exists (select 1 from ${schema.exercises} e where e.lesson_id = ${schema.lessons.id} and ${id} = any(e.question_ids)) or ${id} = any(${schema.lessons.testQuestionIds})`)
  // Open student reports (the flag in the feedback banner), newest first.
  const reports = await db.select({ reason: schema.questionReports.reason, note: schema.questionReports.note, createdAt: schema.questionReports.createdAt })
    .from(schema.questionReports)
    .where(and(eq(schema.questionReports.questionId, id), eq(schema.questionReports.resolved, false)))
    .orderBy(desc(schema.questionReports.createdAt)).limit(50)
  return { ...q, answers, usedIn, reports: reports.map(r => ({ ...r, createdAt: r.createdAt.toISOString() })) }
})
