import { eq, sql } from 'drizzle-orm'

/** Deletes an empty unit; levels are moved or deleted one by one first, so none goes by accident. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const db = useDb()
  const [used] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.lessons).where(eq(schema.lessons.unitId, id))
  if (used?.n) throw createError({ statusCode: 409, statusMessage: 'Move or delete its levels first.' })
  await db.delete(schema.units).where(eq(schema.units.id, id))
  return { ok: true }
})
