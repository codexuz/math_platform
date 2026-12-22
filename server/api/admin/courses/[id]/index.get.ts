import { asc, eq, sql } from 'drizzle-orm'

/** A course, its units and its levels, with what each topic holds: exercises, videos, notes, files and test questions. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const db = useDb()
  const [course] = await db.select().from(schema.courses).where(eq(schema.courses.id, id))
  if (!course) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const count = (kind: BlockKind) => sql<number>`(select count(*)::int from lesson_blocks b where b.lesson_id = lessons.id and b.kind = ${kind})`
  const lessons = await db.select({
    id: schema.lessons.id, unitId: schema.lessons.unitId, kind: schema.lessons.kind, game: schema.lessons.game, title: schema.lessons.title, status: schema.lessons.status,
    premium: schema.lessons.premium, position: schema.lessons.position, durationSec: schema.lessons.durationSec,
    videos: count('video'), texts: count('text'), files: count('file'), problems: sql<number>`coalesce(array_length(${schema.lessons.questionIds}, 1), 0)`,
    tests: sql<number>`coalesce(array_length(${schema.lessons.testQuestionIds}, 1), 0)`, testMinutes: schema.lessons.testMinutes
  }).from(schema.lessons).innerJoin(schema.units, eq(schema.units.id, schema.lessons.unitId)).where(eq(schema.lessons.courseId, id)).orderBy(...pathOrder)
  const units = await db.select().from(schema.units).where(eq(schema.units.courseId, id)).orderBy(asc(schema.units.position), asc(schema.units.id))
  return { course: { ...course, createdAt: course.createdAt.toISOString() }, units, lessons }
})
