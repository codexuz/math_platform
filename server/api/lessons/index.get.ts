import { and, asc, eq, sql } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/**
 * Darslar: published courses for the student's school, with their topic and video counts and progress, and
 * the topic to carry on with. Only problems count: progress is topics whose problems were finished, and
 * the topic to carry on with is the last one with open problems, else the next one not solved yet.
 */
export default defineEventHandler(async (event) => {
  const { id: userId } = await requireUser(event)
  const { lang } = queryValid(event, Query)
  const exam = await userExam(userId)
  const db = useDb()
  const rows = await db.select({
    id: schema.courses.id, slug: schema.courses.slug, title: schema.courses.title, description: schema.courses.description,
    coverUrl: schema.courses.coverUrl, premium: schema.courses.premium,
    lessons: sql<number>`(select count(*)::int from lessons l where l.course_id = courses.id and l.status = 'published' and l.kind = 'lesson')`,
    seconds: sql<number>`(select coalesce(sum(l.duration_sec), 0)::int from lessons l where l.course_id = courses.id and l.status = 'published')`,
    videos: sql<number>`(select count(distinct b.lesson_id)::int from lesson_blocks b join lessons l on l.id = b.lesson_id where l.course_id = courses.id and l.status = 'published' and b.kind = 'video')`,
    graded: sql<number>`(select count(*)::int from lessons l where l.course_id = courses.id and l.status = 'published' and cardinality(l.question_ids) > 0)`,
    done: sql<number>`(select count(*)::int from lessons l where l.course_id = courses.id and l.status = 'published' and cardinality(l.question_ids) > 0
      and exists (select 1 from attempts a where a.lesson_id = l.id and a.user_id = ${userId} and a.mode = 'lesson' and a.finished_at is not null))`
  }).from(schema.courses)
    .where(and(eq(schema.courses.status, 'published'), eq(schema.courses.subject, 'exam'), sql`${exam} = any(${schema.courses.exams})`))
    .orderBy(asc(schema.courses.position), asc(schema.courses.id))
  const courses = rows.filter(r => r.lessons > 0).map(r => ({
    ...r,
    title: pickLang(r.title, lang) || r.title.uz,
    description: r.description ? pickLang(r.description, lang) || r.description.uz : null
  }))

  // The topic to carry on with (never a locked one).
  const open = courses.filter(c => !c.premium).map(c => c.id)
  let resume: { id: number, title: string, started: boolean, course: { slug: string, title: string, pct: number } } | null = null
  if (open.length) {
    const ids = sql.join(open.map(id => sql`${id}`), sql`, `)
    const rowsOf = async (q: ReturnType<typeof sql>) => (await db.execute(q)) as unknown as { id: number, title: Localized, course_id: number }[]
    const [last] = await rowsOf(sql`
      select l.id, l.title, l.course_id from attempts a join lessons l on l.id = a.lesson_id
      where a.user_id = ${userId} and a.mode = 'lesson' and a.finished_at is null and l.status = 'published' and not l.premium and l.course_id in (${ids})
        and not exists (select 1 from attempts b where b.lesson_id = l.id and b.user_id = ${userId} and b.mode = 'lesson' and b.finished_at is not null)
      order by a.started_at desc limit 1`)
    let pick = last ? { ...last, started: true } : null
    if (!pick) {
      const [next] = await rowsOf(sql`
        select l.id, l.title, l.course_id from lessons l
        join courses c on c.id = l.course_id join units u on u.id = l.unit_id
        where l.status = 'published' and not l.premium and l.course_id in (${ids})
          and cardinality(l.question_ids) > 0
          and not exists (select 1 from attempts a where a.lesson_id = l.id and a.user_id = ${userId} and a.mode = 'lesson' and a.finished_at is not null)
        order by c.position, c.id, u.position, u.id, l.position, l.id limit 1`)
      pick = next ? { ...next, started: false } : null
    }
    const c = pick && courses.find(x => x.id === pick.course_id)
    if (pick && c) resume = { id: pick.id, title: pickLang(pick.title, lang) || pick.title.uz, started: pick.started, course: { slug: c.slug, title: c.title, pct: c.graded ? Math.round((c.done / c.graded) * 100) : 0 } }
  }
  return { courses, resume }
})
