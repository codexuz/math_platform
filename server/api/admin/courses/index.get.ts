import { asc, sql } from 'drizzle-orm'

/** Every course with how much is in it. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const rows = await useDb().select({
    course: schema.courses,
    levels: sql<number>`(select count(*)::int from course_levels v where v.course_id = courses.id)`,
    units: sql<number>`(select count(*)::int from units u where u.course_id = courses.id)`,
    lessons: sql<number>`(select count(*)::int from lessons l where l.course_id = courses.id)`,
    published: sql<number>`(select count(*)::int from lessons l where l.course_id = courses.id and l.status = 'published')`
  }).from(schema.courses).orderBy(asc(schema.courses.position), asc(schema.courses.id))
  return rows.map(({ course, ...n }) => ({ ...course, createdAt: course.createdAt.toISOString(), ...n }))
})
