import { asc, eq } from 'drizzle-orm'

/** A course as the builder shows it: its levels, their units and every step with what it holds, and its mock tests. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const db = useDb()
  const [course] = await db.select().from(schema.courses).where(eq(schema.courses.id, id))
  if (!course) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const [levels, units, steps, mocks] = await Promise.all([
    db.select().from(schema.courseLevels).where(eq(schema.courseLevels.courseId, id)).orderBy(asc(schema.courseLevels.position), asc(schema.courseLevels.id)),
    db.select().from(schema.units).where(eq(schema.units.courseId, id)).orderBy(asc(schema.units.position), asc(schema.units.id)),
    builderSteps({ courseId: id }),
    builderMocks({ courseId: id })
  ])
  return { ai: !!(await aiSettings()).provider, job: await writingJob(id), course: { ...course, createdAt: course.createdAt.toISOString() }, levels, units, steps, mocks }
})
