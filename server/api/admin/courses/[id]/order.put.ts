import { and, eq, inArray } from 'drizzle-orm'
import { z } from 'zod'

const Id = z.number().int().positive()
const Body = z.object({ units: z.array(z.object({ id: Id, levels: z.array(Id).max(200) })).max(100) })

/** Puts the course's units in the given order, each with its levels in theirs (a level may change unit). */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const courseId = idParam(getRouterParam(event, 'id'))
  const { units } = await readValid(event, Body)
  const db = useDb()
  const own = units.length ? await db.select({ id: schema.units.id }).from(schema.units).where(and(eq(schema.units.courseId, courseId), inArray(schema.units.id, units.map(u => u.id)))) : []
  if (own.length !== units.length) throw createError({ statusCode: 400, statusMessage: 'A unit is not in this course.' })
  await db.transaction(async (tx) => {
    let position = 0
    for (const [i, u] of units.entries()) {
      await tx.update(schema.units).set({ position: i }).where(eq(schema.units.id, u.id))
      for (const id of u.levels) await tx.update(schema.lessons).set({ unitId: u.id, position: position++ }).where(and(eq(schema.lessons.id, id), eq(schema.lessons.courseId, courseId)))
    }
  })
  return { ok: true }
})
