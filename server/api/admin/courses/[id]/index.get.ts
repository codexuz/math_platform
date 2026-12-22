import type { AiCourse } from '../../../../jobs/course'
import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm'

/** A course as the builder shows it: its levels, their units and every step with what it holds. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const db = useDb()
  const [course] = await db.select().from(schema.courses).where(eq(schema.courses.id, id))
  if (!course) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const [levels, units, steps] = await Promise.all([
    db.select().from(schema.courseLevels).where(eq(schema.courseLevels.courseId, id)).orderBy(asc(schema.courseLevels.position), asc(schema.courseLevels.id)),
    db.select().from(schema.units).where(eq(schema.units.courseId, id)).orderBy(asc(schema.units.position), asc(schema.units.id)),
    builderSteps({ courseId: id })
  ])
  // Steps the AI is writing right now (also after the page was closed and opened again).
  const [job] = await db.select({ id: schema.jobs.id, data: schema.jobs.data }).from(schema.jobs)
    .where(and(eq(schema.jobs.type, 'ai.course'), inArray(schema.jobs.status, ['queued', 'active']), sql`(${schema.jobs.data}->>'courseId')::int = ${id}`)).orderBy(desc(schema.jobs.id)).limit(1)
  return { ai: !!(await aiSettings()).provider, job: job ? { id: job.id, steps: (job.data as AiCourse).steps.map(s => s.id) } : null, course: { ...course, createdAt: course.createdAt.toISOString() }, levels, units, steps }
})
