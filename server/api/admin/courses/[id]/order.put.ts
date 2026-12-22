import { and, eq, inArray } from 'drizzle-orm'
import { z } from 'zod'

const Id = z.number().int().positive()
const Body = z.object({ levels: z.array(z.object({ id: Id, units: z.array(z.object({ id: Id, steps: z.array(Id).max(200) })).max(100) })).min(1).max(30) })

/** Puts the course in the given order: its levels, their units, and their steps (which may have moved). */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const courseId = idParam(getRouterParam(event, 'id'))
  const { levels } = await readValid(event, Body)
  const db = useDb()
  const units = levels.flatMap(l => l.units)
  const own = async (table: typeof schema.units | typeof schema.courseLevels, ids: number[]) =>
    !ids.length || (await db.select({ id: table.id }).from(table).where(and(eq(table.courseId, courseId), inArray(table.id, ids)))).length === new Set(ids).size
  if (!(await own(schema.courseLevels, levels.map(l => l.id))) || !(await own(schema.units, units.map(u => u.id)))) throw createError({ statusCode: 400, statusMessage: 'That is not in this course. Reload the page.' })
  await db.transaction(async (tx) => {
    let at = 0
    for (const [i, l] of levels.entries()) {
      await tx.update(schema.courseLevels).set({ position: i }).where(eq(schema.courseLevels.id, l.id))
      for (const u of l.units) {
        await tx.update(schema.units).set({ levelId: l.id, position: at++ }).where(eq(schema.units.id, u.id))
        for (const [position, id] of u.steps.entries()) await tx.update(schema.lessons).set({ unitId: u.id, position }).where(and(eq(schema.lessons.id, id), eq(schema.lessons.courseId, courseId)))
      }
    }
  })
  return { ok: true }
})
