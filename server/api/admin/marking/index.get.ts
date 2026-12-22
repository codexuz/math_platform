import { and, asc, eq, desc, isNotNull, sql } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ status: z.enum(['waiting', 'marked']).default('waiting'), course: z.coerce.number().int().positive().optional() })

/** Written work: what waits to be checked, oldest first, or what was checked, latest first. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { status, course } = queryValid(event, Query)
  const db = useDb()
  const a = schema.attempts
  const written = sql`exists (select 1 from ${schema.answers} w join ${schema.questions} q on q.id = w.question_id where w.attempt_id = ${a.id} and q.type = 'essay')`
  const rows = await db.select({ attempt: a, exercise: schema.exercises, lesson: schema.lessons.title, course: schema.courses.title, name: schema.users.name, grade: schema.users.grade }).from(a)
    .innerJoin(schema.lessons, eq(schema.lessons.id, a.lessonId)).leftJoin(schema.exercises, eq(schema.exercises.id, a.exerciseId))
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId)).innerJoin(schema.users, eq(schema.users.id, a.userId))
    .where(and(isNotNull(a.finishedAt), ...(status === 'waiting' ? [toMark()] : [eq(a.waiting, false), written]), course ? eq(schema.lessons.courseId, course) : undefined))
    .orderBy(status === 'waiting' ? asc(a.finishedAt) : desc(a.finishedAt)).limit(200)
  const [{ waiting } = { waiting: 0 }] = await db.select({ waiting: sql<number>`count(*)::int` }).from(a).where(toMark())
  return {
    waiting,
    rows: rows.map(r => ({
      id: r.attempt.id, name: r.name, grade: r.grade, at: r.attempt.finishedAt!.toISOString(), late: r.attempt.late, percent: r.attempt.score?.scaled ?? null,
      exercise: r.exercise ? exerciseName(r.exercise, 'uz') : 'Test', lesson: r.lesson.uz, lessonId: r.attempt.lessonId!, course: r.course.uz
    }))
  }
})
