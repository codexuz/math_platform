import { eq, sql } from 'drizzle-orm'

/** Adds a unit at the end of the course. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const courseId = idParam(getRouterParam(event, 'id'))
  const body = await readValid(event, UnitBody)
  const db = useDb()
  const [course] = await db.select({ id: schema.courses.id }).from(schema.courses).where(eq(schema.courses.id, courseId))
  if (!course) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const [{ next } = { next: 0 }] = await db.select({ next: sql<number>`coalesce(max(${schema.units.position}) + 1, 0)::int` }).from(schema.units).where(eq(schema.units.courseId, courseId))
  const [row] = await db.insert(schema.units).values({ courseId, ...body, position: next }).returning({ id: schema.units.id })
  return row
})
