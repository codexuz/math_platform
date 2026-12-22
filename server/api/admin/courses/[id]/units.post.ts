import { and, eq, sql } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ levelId: z.number().int().positive() })

/** Adds a unit at the end of a level. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const courseId = idParam(getRouterParam(event, 'id'))
  const { levelId } = await readValid(event, Body)
  const db = useDb()
  const [level] = await db.select({ id: schema.courseLevels.id }).from(schema.courseLevels).where(and(eq(schema.courseLevels.id, levelId), eq(schema.courseLevels.courseId, courseId)))
  if (!level) throw createError({ statusCode: 400, statusMessage: 'That level is not in this course.' })
  const [{ next } = { next: 0 }] = await db.select({ next: sql<number>`coalesce(max(${schema.units.position}) + 1, 0)::int` }).from(schema.units).where(eq(schema.units.courseId, courseId))
  const [row] = await db.insert(schema.units).values({ courseId, levelId, title: NEW_UNIT, emoji: '📘', position: next }).returning({ id: schema.units.id })
  return row
})
