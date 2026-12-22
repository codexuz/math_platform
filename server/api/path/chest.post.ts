import { eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ unitId: z.number().int().positive() })

/** Opens the chest at the end of a finished unit, once. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  const { unitId } = await readValid(event, Body)
  const db = useDb()
  const [row] = await db.select({ course: schema.courses.slug, level: schema.units.levelId, coins: schema.units.chestCoins }).from(schema.units)
    .innerJoin(schema.courses, eq(schema.courses.id, schema.units.courseId)).where(eq(schema.units.id, unitId))
  const unit = row && (await pathView(id, row, 'uz'))?.units.find(u => u.id === unitId)
  if (!row || !unit) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  if (unit.chest === 'locked') throw createError({ statusCode: 409, statusMessage: 'not_done' })
  if (!(await claimOnce(id, `chest:${unitId}`, row.coins))) throw createError({ statusCode: 409, statusMessage: 'claimed' })
  return { coins: row.coins }
})
