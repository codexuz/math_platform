import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  await useDb().delete(schema.achievementDefs).where(eq(schema.achievementDefs.id, id))
  return { ok: true }
})
