import { and, eq, inArray, isNotNull, isNull, sql } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ level: z.coerce.number().int().positive().optional() })
const MAX_ROWS = 300

/** How learners do in a course (or one level of it): each one's steps and scores, every exercise, and the questions missed most. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { level } = queryValid(event, Query)
  const db = useDb()
  const steps = await db.select({ id: schema.lessons.id, unitId: schema.lessons.unitId, unit: schema.units.title, title: schema.lessons.title, kind: schema.lessons.kind }).from(schema.lessons)
    .innerJoin(schema.units, eq(schema.units.id, schema.lessons.unitId))
    .where(and(eq(schema.lessons.courseId, id), eq(schema.lessons.status, 'published'), level ? eq(schema.units.levelId, level) : undefined)).orderBy(...pathOrder)
  const ids = steps.map(s => s.id)
  const exercises = await exercisesOf(ids)
  const [results, places, reviewed, tried, missed] = ids.length
    ? await Promise.all([
        exercises.length ? db.select().from(schema.exerciseResults).where(inArray(schema.exerciseResults.exerciseId, exercises.map(x => x.id))) : [],
        db.select({ userId: schema.lessonProgress.userId, stepId: schema.lessonProgress.lessonId, doneAt: schema.lessonProgress.doneAt, at: schema.lessonProgress.updatedAt }).from(schema.lessonProgress).where(inArray(schema.lessonProgress.lessonId, ids)),
        // A review of games: its best play.
        db.select({ userId: schema.levelPlays.userId, stepId: sql<number>`${schema.levelPlays.lessonId}`, best: sql<number>`max(${schema.levelPlays.correct}::float / greatest(${schema.levelPlays.total}, 1))`, at: sql<Date>`max(${schema.levelPlays.finishedAt})` }).from(schema.levelPlays)
          .where(and(inArray(schema.levelPlays.lessonId, ids), isNull(schema.levelPlays.exerciseId), isNotNull(schema.levelPlays.finishedAt))).groupBy(schema.levelPlays.userId, schema.levelPlays.lessonId),
        // Tests, and reviews of problems.
        db.select({ userId: schema.attempts.userId, stepId: sql<number>`${schema.attempts.lessonId}`, best: sql<number>`max(${schema.attempts.correct}::float / greatest(cardinality(${schema.attempts.questionIds}), 1))`, at: sql<Date>`max(${schema.attempts.finishedAt})` }).from(schema.attempts)
          .where(and(inArray(schema.attempts.lessonId, ids), isNull(schema.attempts.exerciseId), isNotNull(schema.attempts.finishedAt))).groupBy(schema.attempts.userId, schema.attempts.lessonId),
        db.select({ id: schema.questions.id, stepId: sql<number>`${schema.attempts.lessonId}`, stem: sql<string>`${schema.questions.content}->'uz'->>'stem'`, answers: sql<number>`count(*)::int`, wrong: sql<number>`(count(*) filter (where not ${schema.answers.correct}))::int` }).from(schema.answers)
          .innerJoin(schema.attempts, eq(schema.attempts.id, schema.answers.attemptId)).innerJoin(schema.questions, eq(schema.questions.id, schema.answers.questionId))
          .where(and(inArray(schema.attempts.lessonId, ids), eq(schema.answers.marked, true))).groupBy(schema.questions.id, schema.attempts.lessonId)
          .having(sql`count(*) >= 3 and count(*) filter (where not ${schema.answers.correct}) > 0`)
          .orderBy(sql`avg(case when ${schema.answers.correct} then 0 else 1 end) desc`, sql`count(*) desc`).limit(10)
      ])
    : [[], [], [], [], []] as const

  const kind = new Map(steps.map(s => [s.id, s.kind]))
  const lessonOf = new Map(exercises.map(x => [x.id, x.lessonId]))
  const work = new Map<string, StepWork & { best: number[] }>()
  const at = (userId: number, stepId: number, when: Date | string) => {
    const w = work.get(`${userId}:${stepId}`) ?? { userId, stepId, done: false, percent: null, at: 0, best: [] }
    w.at = Math.max(w.at, new Date(when).getTime())
    work.set(`${userId}:${stepId}`, w)
    return w
  }
  for (const r of results) at(r.userId, lessonOf.get(r.exerciseId)!, r.updatedAt).best.push(r.percent)
  for (const p of places) at(p.userId, p.stepId, p.at).done = !!p.doneAt
  for (const r of [...reviewed, ...tried.filter(r => kind.get(r.stepId) !== 'lesson')]) {
    const w = at(r.userId, r.stepId, r.at)
    w.done = true
    w.best.push(Math.round(r.best * 100))
  }
  const report = courseReport(ids, [...work.values()].map(w => ({ ...w, percent: mean(w.best) })))
  const shown = report.rows.slice(0, MAX_ROWS)
  const users = new Map((shown.length ? await db.select({ id: schema.users.id, name: schema.users.name, grade: schema.users.grade }).from(schema.users).where(inArray(schema.users.id, shown.map(r => r.userId))) : []).map(u => [u.id, u]))
  return {
    learners: report.rows.length, completion: report.completion, percent: report.percent,
    steps: steps.map(s => ({ id: s.id, kind: s.kind, title: s.title, unit: s.unit, ...report.steps[s.id]!,
      exercises: exercises.filter(x => x.lessonId === s.id).map((x) => {
        const own = results.filter(r => r.exerciseId === x.id)
        return { id: x.id, name: exerciseName(x, 'uz'), form: x.form, tried: own.length, passed: own.filter(r => r.passedAt).length, percent: mean(own.map(r => r.percent)) }
      })
    })),
    rows: shown.map(r => ({ ...r, name: users.get(r.userId)?.name ?? '', grade: users.get(r.userId)?.grade ?? null, last: new Date(r.last).toISOString() })),
    missed: missed.map(q => ({ ...q, stem: q.stem ?? '' }))
  }
})
