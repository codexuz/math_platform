import { and, eq, sql } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ title: z.string().trim().min(1).max(160), unitId: z.number().int().positive(), kind: z.enum(['topic', 'game']) })

/** Adds a draft level at the end of a unit: a teacher's topic, or a game (a checkpoint until it is set up). */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const courseId = idParam(getRouterParam(event, 'id'))
  const { title, unitId, kind } = await readValid(event, Body)
  const db = useDb()
  const [unit] = await db.select({ id: schema.units.id }).from(schema.units).where(and(eq(schema.units.id, unitId), eq(schema.units.courseId, courseId)))
  if (!unit) throw createError({ statusCode: 400, statusMessage: 'That unit is not in this course.' })
  const [{ next } = { next: 0 }] = await db.select({ next: sql<number>`coalesce(max(${schema.lessons.position}) + 1, 0)::int` }).from(schema.lessons).where(eq(schema.lessons.courseId, courseId))
  const [row] = await db.insert(schema.lessons).values({ courseId, unitId, kind, title: { uz: title }, game: kind === 'game' ? { type: 'mix' } : null, position: next }).returning({ id: schema.lessons.id })
  return row
})
