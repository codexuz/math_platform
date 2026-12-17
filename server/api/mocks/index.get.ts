import { and, asc, desc, eq, isNotNull, sql } from 'drizzle-orm'

/** The free tests catalogue: each test with how many students took it, my best score and any paper in progress. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const db = useDb()
  const tpl = await getTemplate('ms')
  const tests = await db.select().from(schema.tests)
    .where(and(eq(schema.tests.exam, 'ms'), eq(schema.tests.status, 'published')))
    .orderBy(asc(schema.tests.position), asc(schema.tests.id))
  const attempts = await db.select().from(schema.attempts)
    .where(and(eq(schema.attempts.userId, user.id), eq(schema.attempts.mode, 'mock')))
    .orderBy(desc(schema.attempts.startedAt))
  const takers = await db.select({ testId: schema.attempts.testId, n: sql<number>`count(distinct ${schema.attempts.userId})::int` })
    .from(schema.attempts)
    .where(and(eq(schema.attempts.mode, 'mock'), isNotNull(schema.attempts.finishedAt)))
    .groupBy(schema.attempts.testId)
  const now = Date.now()
  return {
    template: { timeMin: tpl.timeMin, sections: tpl.sections, scale: tpl.scale, length: templateLength(tpl.sections) },
    tests: tests.map((t) => {
      const mine = attempts.filter(a => a.testId === t.id)
      const done = mine.filter(a => a.finishedAt && a.score)
      const best = done.reduce<typeof done[number] | null>((b, a) => (!b || (a.score!.scaled > b.score!.scaled) ? a : b), null)
      const open = mine.find(a => !a.finishedAt && a.deadlineAt && a.deadlineAt.getTime() + GRACE_MS > now)
      return {
        id: t.id,
        title: t.title,
        kind: t.kind,
        questions: t.questionIds.length,
        takers: takers.find(x => x.testId === t.id)?.n ?? 0,
        attempts: done.length,
        best: best ? { id: best.id, scaled: best.score!.scaled, band: best.score!.band } : null,
        last: done[0] ? { id: done[0].id, scaled: done[0].score!.scaled, at: done[0].finishedAt!.toISOString() } : null,
        open: open ? { id: open.id, deadline: open.deadlineAt!.toISOString() } : null
      }
    })
  }
})
