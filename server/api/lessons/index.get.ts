import { and, asc, eq, sql } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** Darslar: published courses for the student's school, with lesson counts and their progress. */
export default defineEventHandler(async (event) => {
  const { id: userId } = await requireUser(event)
  const { lang } = queryValid(event, Query)
  const exam = await userExam(userId)
  const db = useDb()
  const rows = await db.select({
    id: schema.courses.id, slug: schema.courses.slug, title: schema.courses.title, description: schema.courses.description,
    coverUrl: schema.courses.coverUrl, premium: schema.courses.premium,
    lessons: sql<number>`(select count(*)::int from lessons l where l.course_id = courses.id and l.status = 'published')`,
    seconds: sql<number>`(select coalesce(sum(l.duration_sec), 0)::int from lessons l where l.course_id = courses.id and l.status = 'published')`,
    done: sql<number>`(select count(*)::int from lesson_progress p join lessons l on l.id = p.lesson_id where l.course_id = courses.id and l.status = 'published' and p.user_id = ${userId} and p.completed_at is not null)`
  }).from(schema.courses)
    .where(and(eq(schema.courses.status, 'published'), sql`${exam} = any(${schema.courses.exams})`))
    .orderBy(asc(schema.courses.position), asc(schema.courses.id))
  return rows.filter(r => r.lessons > 0).map(r => ({
    ...r,
    title: pickLang(r.title, lang) || r.title.uz,
    description: r.description ? pickLang(r.description, lang) || r.description.uz : null
  }))
})
