import { and, eq, sql } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ unitId: z.number().int().positive(), kind: z.enum(STEP_KINDS), title: LocText(160).optional() })

/** Adds a draft step (a lesson, a review or a test) at the end of a unit. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const courseId = idParam(getRouterParam(event, 'id'))
  const { unitId, kind, title } = await readValid(event, Body)
  const db = useDb()
  const [unit] = await db.select({ id: schema.units.id }).from(schema.units).where(and(eq(schema.units.id, unitId), eq(schema.units.courseId, courseId)))
  if (!unit) throw createError({ statusCode: 400, statusMessage: 'That unit is not in this course.' })
  const [{ next } = { next: 0 }] = await db.select({ next: sql<number>`coalesce(max(${schema.lessons.position}) + 1, 0)::int` }).from(schema.lessons).where(eq(schema.lessons.unitId, unitId))
  const [row] = await db.insert(schema.lessons).values({ courseId, unitId, kind, title: title ?? NEW_STEP[kind], position: next }).returning({ id: schema.lessons.id })
  return row
})
