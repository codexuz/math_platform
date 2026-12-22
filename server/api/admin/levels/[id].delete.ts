import { eq, sql } from 'drizzle-orm'
import { z } from 'zod'

/** Deletes a level with everything in it. `steps` is how many steps the admin was told would go. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { steps } = queryValid(event, z.object({ steps: z.coerce.number().int().min(0) }))
  const db = useDb()
  const [level] = await db.select().from(schema.courseLevels).where(eq(schema.courseLevels.id, id))
  if (!level) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const [{ n } = { n: 0 }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.courseLevels).where(eq(schema.courseLevels.courseId, level.courseId))
  if (n < 2) throw createError({ statusCode: 409, statusMessage: 'A course keeps at least one level.' })
  if (await stepsIn(sql`${schema.units.levelId} = ${id}`) !== steps) throw createError({ statusCode: 409, statusMessage: 'The level has changed. Look again before deleting it.' })
  await db.delete(schema.courseLevels).where(eq(schema.courseLevels.id, id))
  return { ok: true }
})
