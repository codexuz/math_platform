import { eq } from 'drizzle-orm'

/** Takes the PIN off the parents' page: it asks a sum again. */
export default defineEventHandler(async (event) => {
  const { id } = await requireParent(event)
  await useDb().delete(schema.parentPins).where(eq(schema.parentPins.userId, id))
  return { ok: true }
})
