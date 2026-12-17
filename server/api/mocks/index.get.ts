import { and, asc, desc, eq, inArray, isNotNull, sql } from 'drizzle-orm'

const LANG = new Set(['uz', 'ru', 'en'])

/**
 * The free tests catalogue for the specialised schools: every published test of the
 * Presidential, Al-Xorazmiy and Mirzo Ulug'bek templates with its format, star rating, how many
 * students took it, my best result and any paper in progress.
 */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const q = getQuery(event)
  const lang = LANG.has(String(q.lang)) ? String(q.lang) : 'uz'
  const db = useDb()
  const keys = EXAMS.flatMap(e => e.templates)
  const templates = await db.select().from(schema.examTemplates).where(inArray(schema.examTemplates.key, keys))
  const tests = await db.select().from(schema.tests)
    .where(and(inArray(schema.tests.exam, keys), eq(schema.tests.status, 'published')))
    .orderBy(asc(schema.tests.position), asc(schema.tests.id))
  const ids = tests.map(t => t.id)
  const attempts = ids.length
    ? await db.select().from(schema.attempts)
        .where(and(eq(schema.attempts.userId, user.id), eq(schema.attempts.mode, 'mock'), inArray(schema.attempts.testId, ids)))
        .orderBy(desc(schema.attempts.startedAt))
    : []
  const takers = await db.select({ testId: schema.attempts.testId, n: sql<number>`count(distinct ${schema.attempts.userId})::int` })
    .from(schema.attempts)
    .where(and(eq(schema.attempts.mode, 'mock'), isNotNull(schema.attempts.finishedAt)))
    .groupBy(schema.attempts.testId)
  const ratings = await db.select({ testId: schema.testRatings.testId, avg: sql<number>`avg(${schema.testRatings.stars})::float`, n: sql<number>`count(*)::int` })
    .from(schema.testRatings).groupBy(schema.testRatings.testId)
  const now = Date.now()
  const tplOut = (k: string) => {
    const t = templates.find(x => x.key === k)
    if (!t) return null
    return {
      key: t.key,
      exam: examOfTemplate(t.key),
      name: pickLang(t.name, lang),
      timeMin: t.timeMin,
      length: templateLength(t.sections),
      sections: groupSections(t.sections, lang)
    }
  }
  return {
    exam: await userExam(user.id),
    templates: keys.map(tplOut).filter(Boolean),
    tests: tests.map((t) => {
      const mine = attempts.filter(a => a.testId === t.id)
      const done = mine.filter(a => a.finishedAt && a.score)
      const best = done.reduce<typeof done[number] | null>((b, a) => (!b || (a.score!.scaled > b.score!.scaled) ? a : b), null)
      const open = mine.find(a => !a.finishedAt && a.deadlineAt && a.deadlineAt.getTime() + GRACE_MS > now)
      const rating = ratings.find(r => r.testId === t.id)
      return {
        id: t.id,
        title: t.title,
        template: t.exam,
        exam: examOfTemplate(t.exam),
        questions: t.questionIds.length,
        takers: takers.find(x => x.testId === t.id)?.n ?? 0,
        rating: rating ? Math.round(rating.avg * 10) / 10 : null,
        ratings: rating?.n ?? 0,
        attempts: done.length,
        best: best ? { id: best.id, scaled: best.score!.scaled, correct: best.correct } : null,
        open: open ? { id: open.id, deadline: open.deadlineAt!.toISOString() } : null
      }
    })
  }
})
