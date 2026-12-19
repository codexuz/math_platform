import { asc, sql } from 'drizzle-orm'

/** Every course with its lesson counts (all, published, with a video). */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const rows = await useDb().select({
    course: schema.courses,
    lessons: sql<number>`(select count(*)::int from lessons l where l.course_id = courses.id)`,
    published: sql<number>`(select count(*)::int from lessons l where l.course_id = courses.id and l.status = 'published')`,
    withVideo: sql<number>`(select count(distinct b.lesson_id)::int from lesson_blocks b join lessons l on l.id = b.lesson_id where l.course_id = courses.id and b.kind = 'video')`
  }).from(schema.courses).orderBy(asc(schema.courses.position), asc(schema.courses.id))
  return rows.map(r => ({ ...r.course, createdAt: r.course.createdAt.toISOString(), lessons: r.lessons, published: r.published, withVideo: r.withVideo }))
})
