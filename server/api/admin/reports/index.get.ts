import { and, desc, eq, inArray, sql } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ status: z.enum(['open', 'fixed', 'dismissed']).default('open'), course: z.coerce.number().int().positive().optional(), lesson: z.coerce.number().int().positive().optional() })

/** Mistakes learners reported in questions, one row for each question, with where it is asked. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { status, course, lesson } = queryValid(event, Query)
  const db = useDb()
  const r = schema.questionReports
  const where = status === 'open' ? eq(r.resolved, false) : and(eq(r.resolved, true), eq(r.dismissed, status === 'dismissed'))
  const rows = await db.select({ report: r, name: schema.users.name, content: schema.questions.content }).from(r)
    .innerJoin(schema.questions, eq(schema.questions.id, r.questionId)).innerJoin(schema.users, eq(schema.users.id, r.userId)).where(where).orderBy(desc(r.createdAt)).limit(500)
  const ids = [...new Set(rows.map(x => x.report.questionId))]
  const places = ids.length
    ? await db.select({ questionId: sql<number>`q.id`, lessonId: schema.lessons.id, title: schema.lessons.title, courseId: schema.lessons.courseId, course: schema.courses.title }).from(schema.lessons)
        .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId))
        .innerJoin(sql`(select id from questions where ${inArray(sql`id`, ids)}) q`, sql`q.id = any(${schema.lessons.testQuestionIds}) or exists (select 1 from ${schema.exercises} e where e.lesson_id = ${schema.lessons.id} and q.id = any(e.question_ids))`)
    : []
  const [{ open } = { open: 0 }] = await db.select({ open: sql<number>`count(distinct ${r.questionId})::int` }).from(r).where(eq(r.resolved, false))
  return {
    open,
    questions: ids.map((id) => {
      const own = rows.filter(x => x.report.questionId === id)
      return {
        id, stem: own[0]!.content.uz.stem, at: own[0]!.report.createdAt.toISOString(),
        reports: own.map(x => ({ id: x.report.id, name: x.name, reason: x.report.reason, note: x.report.note, at: x.report.createdAt.toISOString() })),
        places: places.filter(p => p.questionId === id).map(p => ({ lessonId: p.lessonId, lesson: p.title.uz, courseId: p.courseId, course: p.course.uz }))
      }
    }).filter(q => (!course || q.places.some(p => p.courseId === course)) && (!lesson || q.places.some(p => p.lessonId === lesson)))
  }
})
