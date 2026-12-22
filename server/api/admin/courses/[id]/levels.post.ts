import { eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = LevelBody.partial().or(z.undefined())

/** Adds a level at the end of the course; without a name it is the next one (after Grade 2, Grade 3). */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const courseId = idParam(getRouterParam(event, 'id'))
  const body = await readValid(event, Body)
  const db = useDb()
  const [course] = await db.select({ subject: schema.courses.subject }).from(schema.courses).where(eq(schema.courses.id, courseId))
  if (!course) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const have = await db.select().from(schema.courseLevels).where(eq(schema.courseLevels.courseId, courseId))
  const [row] = await db.insert(schema.courseLevels).values({ courseId, ...nextLevel(course.subject, have), ...body, position: Math.max(-1, ...have.map(l => l.position)) + 1 }).returning({ id: schema.courseLevels.id })
  return row
})
