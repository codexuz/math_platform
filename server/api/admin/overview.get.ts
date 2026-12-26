import { sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const db = useDb()
  const one = async (q: ReturnType<typeof sql>) => Number((await db.execute(q))[0]?.n ?? 0)
  const today = tashkentDay()
  return {
    students: await one(sql`select count(*) n from users where role = 'student'`),
    newThisWeek: await one(sql`select count(*) n from users where created_at > now() - interval '7 days'`),
    activeToday: await one(sql`select count(*) n from activity where day = ${today}`),
    questions: await one(sql`select (select count(*) from questions) + (select count(*) from mock_questions) n`),
    courses: await one(sql`select count(*) n from courses where status = 'published'`),
    lessons: await one(sql`select count(*) n from lessons l join courses c on c.id = l.course_id where l.status = 'published' and c.status = 'published'`),
    answersToday: await one(sql`select coalesce(sum(solved), 0) n from activity where day = ${today}`),
    testsThisWeek: await one(sql`select (select count(*) from attempts where mode = 'test' and finished_at > now() - interval '7 days') + (select count(*) from mock_attempts where finished_at > now() - interval '7 days') n`)
  }
})
