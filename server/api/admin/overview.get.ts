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
    questions: await one(sql`select count(*) n from questions where status = 'published'`),
    drafts: await one(sql`select count(*) n from questions where status = 'draft'`),
    lessons: await one(sql`select count(*) n from lessons l join courses c on c.id = l.course_id where l.status = 'published' and c.status = 'published'`),
    answersToday: await one(sql`select coalesce(sum(solved), 0) n from activity where day = ${today}`),
    testsThisWeek: await one(sql`select count(*) n from attempts where mode = 'test' and finished_at > now() - interval '7 days'`),
    byTopic: (await db.execute(sql`select t.id, t.name, count(q.id)::int n from topics t left join questions q on q.topic_id = t.id and q.status = 'published' where t.parent_id is not null group by t.id order by n asc, t.id limit 8`)) as unknown as { id: number, name: Localized, n: number }[]
  }
})
