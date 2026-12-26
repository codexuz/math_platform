import { and, eq, inArray } from 'drizzle-orm'
import { z } from 'zod'

const Id = z.number().int().positive()
const Body = z.object({ units: z.array(z.object({ id: Id, steps: z.array(Id).max(200) })).max(UNITS_MAX) })

/** Puts the course in the given order: its units, and their steps (which may have moved). */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const courseId = idParam(getRouterParam(event, 'id'))
  const { units } = await readValid(event, Body)
  const db = useDb()
  const ids = units.map(u => u.id)
  const own = ids.length ? await db.select({ id: schema.units.id }).from(schema.units).where(and(eq(schema.units.courseId, courseId), inArray(schema.units.id, ids))) : []
  if (own.length !== new Set(ids).size) throw createError({ statusCode: 400, statusMessage: 'That is not in this course. Reload the page.' })
  await db.transaction(async (tx) => {
    for (const [at, u] of units.entries()) {
      await tx.update(schema.units).set({ position: at }).where(eq(schema.units.id, u.id))
      for (const [position, id] of u.steps.entries()) await tx.update(schema.lessons).set({ unitId: u.id, position }).where(and(eq(schema.lessons.id, id), eq(schema.lessons.courseId, courseId)))
    }
  })
  return { ok: true }
})
