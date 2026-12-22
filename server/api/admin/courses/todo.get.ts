import { eq, sql } from 'drizzle-orm'

/** How much waits for the admin in all courses: written work to check and questions reported. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const db = useDb()
  const r = schema.questionReports
  const [[a], [b]] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int` }).from(schema.attempts).where(eq(schema.attempts.waiting, true)),
    db.select({ n: sql<number>`count(distinct ${r.questionId})::int` }).from(r).where(eq(r.resolved, false))
  ])
  return { marking: a?.n ?? 0, reports: b?.n ?? 0 }
})
