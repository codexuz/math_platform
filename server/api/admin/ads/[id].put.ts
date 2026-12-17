import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const body = await readValid(event, AdBody)
  assertAd(body)
  const [row] = await useDb().update(schema.ads).set({ ...body, updatedAt: new Date() }).where(eq(schema.ads.id, id)).returning()
  if (!row) throw createError({ statusCode: 404, statusMessage: 'No such ad' })
  return row
})
