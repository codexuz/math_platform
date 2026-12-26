import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ levelId: z.number().int().positive(), title: LocText(160) })

/** Adds a hidden mock test at the end of a level. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const courseId = idParam(getRouterParam(event, 'id'))
  const { levelId, title } = await readValid(event, Body)
  const db = useDb()
  const [level] = await db.select({ id: schema.courseLevels.id }).from(schema.courseLevels).where(and(eq(schema.courseLevels.id, levelId), eq(schema.courseLevels.courseId, courseId)))
  if (!level) throw createError({ statusCode: 400, statusMessage: 'That level is not in this course.' })
  const [row] = await db.insert(schema.mockTests).values({ courseId, levelId, title, position: await nextMockPosition(levelId) }).returning({ id: schema.mockTests.id })
  return row
})
