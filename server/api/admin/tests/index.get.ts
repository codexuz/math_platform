import { asc, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const rows = await useDb().select({
    id: schema.tests.id, exam: schema.tests.exam, title: schema.tests.title, kind: schema.tests.kind,
    status: schema.tests.status, position: schema.tests.position, questionIds: schema.tests.questionIds,
    attempts: sql<number>`(select count(*)::int from attempts a where a.test_id = ${schema.tests.id} and a.finished_at is not null)`,
    avg: sql<number | null>`(select round(avg((a.score->>'scaled')::numeric), 1) from attempts a where a.test_id = ${schema.tests.id} and a.score is not null)`
  }).from(schema.tests).orderBy(asc(schema.tests.position), asc(schema.tests.id))
  return rows.map(({ questionIds, ...r }) => ({ ...r, questions: questionIds.length, avg: r.avg === null ? null : Number(r.avg) }))
})
