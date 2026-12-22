import { and, eq, inArray, isNotNull, sql } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ level: z.coerce.number().int().positive().optional() })
const MAX_ROWS = 300

/** How learners do in a course (or one level of it): each one's steps and scores, and the questions missed most. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { level } = queryValid(event, Query)
  const db = useDb()
  const steps = await db.select({ id: schema.lessons.id, unitId: schema.lessons.unitId, unit: schema.units.title, title: schema.lessons.title, kind: schema.lessons.kind, game: schema.lessons.game, questionIds: schema.lessons.questionIds }).from(schema.lessons)
    .innerJoin(schema.units, eq(schema.units.id, schema.lessons.unitId))
    .where(and(eq(schema.lessons.courseId, id), eq(schema.lessons.status, 'published'), level ? eq(schema.units.levelId, level) : undefined)).orderBy(...pathOrder)
  const ids = steps.map(s => s.id)
  const [played, tried, read, missed] = ids.length
    ? await Promise.all([
        db.select({ userId: schema.levelPlays.userId, stepId: sql<number>`${schema.levelPlays.lessonId}`, best: sql<number>`max(${schema.levelPlays.correct}::float / greatest(${schema.levelPlays.total}, 1))`, at: sql<Date>`max(${schema.levelPlays.finishedAt})` }).from(schema.levelPlays)
          .where(and(inArray(schema.levelPlays.lessonId, ids), isNotNull(schema.levelPlays.finishedAt))).groupBy(schema.levelPlays.userId, schema.levelPlays.lessonId),
        db.select({ userId: schema.attempts.userId, stepId: sql<number>`${schema.attempts.lessonId}`, mode: schema.attempts.mode, best: sql<number>`max(${schema.attempts.correct}::float / greatest(cardinality(${schema.attempts.questionIds}), 1))`, at: sql<Date>`max(${schema.attempts.finishedAt})` }).from(schema.attempts)
          .where(and(inArray(schema.attempts.lessonId, ids), inArray(schema.attempts.mode, ['lesson', 'test']), isNotNull(schema.attempts.finishedAt))).groupBy(schema.attempts.userId, schema.attempts.lessonId, schema.attempts.mode),
        db.select({ userId: schema.lessonProgress.userId, stepId: schema.lessonProgress.lessonId, at: schema.lessonProgress.completedAt }).from(schema.lessonProgress)
          .where(and(inArray(schema.lessonProgress.lessonId, ids), isNotNull(schema.lessonProgress.completedAt))),
        db.select({ id: schema.questions.id, stepId: sql<number>`${schema.attempts.lessonId}`, stem: sql<string>`${schema.questions.content}->'uz'->>'stem'`, answers: sql<number>`count(*)::int`, wrong: sql<number>`(count(*) filter (where not ${schema.answers.correct}))::int` }).from(schema.answers)
          .innerJoin(schema.attempts, eq(schema.attempts.id, schema.answers.attemptId)).innerJoin(schema.questions, eq(schema.questions.id, schema.answers.questionId))
          .where(inArray(schema.attempts.lessonId, ids)).groupBy(schema.questions.id, schema.attempts.lessonId)
          .having(sql`count(*) >= 3 and count(*) filter (where not ${schema.answers.correct}) > 0`)
          .orderBy(sql`avg(case when ${schema.answers.correct} then 0 else 1 end) desc`, sql`count(*) desc`).limit(10)
      ])
    : [[], [], [], []] as const

  const work = new Map<string, StepWork>()
  const at = (r: { userId: number, stepId: number, at: Date | string | null }) => {
    const key = `${r.userId}:${r.stepId}`
    const w = work.get(key) ?? { userId: r.userId, stepId: r.stepId, games: null, problems: null, test: null, read: false, at: 0 }
    w.at = Math.max(w.at, r.at ? new Date(r.at).getTime() : 0)
    work.set(key, w)
    return w
  }
  for (const r of played) at(r).games = r.best
  for (const r of tried) at(r)[r.mode === 'test' ? 'test' : 'problems'] = r.best
  for (const r of read) at(r).read = true

  const report = courseReport(steps.map((s): ReportStep => {
    const unit = s.kind === 'review' ? steps.filter(x => x.unitId === s.unitId && x.kind === 'lesson') : [s]
    const games = s.kind !== 'test' && unit.some(x => x.game)
    return { id: s.id, kind: s.kind, games, problems: s.kind === 'lesson' ? s.questionIds.length > 0 : s.kind === 'review' && !games }
  }), [...work.values()])
  const shown = report.rows.slice(0, MAX_ROWS)
  const users = new Map((shown.length ? await db.select({ id: schema.users.id, name: schema.users.name, grade: schema.users.grade }).from(schema.users).where(inArray(schema.users.id, shown.map(r => r.userId))) : []).map(u => [u.id, u]))
  return {
    learners: report.rows.length, completion: report.completion, percent: report.percent,
    steps: steps.map(s => ({ id: s.id, kind: s.kind, title: s.title, unit: s.unit, ...report.steps[s.id]! })),
    rows: shown.map(r => ({ ...r, name: users.get(r.userId)?.name ?? '', grade: users.get(r.userId)?.grade ?? null, last: new Date(r.last).toISOString() })),
    missed: missed.map(q => ({ ...q, stem: q.stem ?? '' }))
  }
})
