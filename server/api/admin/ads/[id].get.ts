import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const [row] = await useDb().select().from(schema.ads).where(eq(schema.ads.id, id))
  if (!row) throw createError({ statusCode: 404, statusMessage: 'No such ad' })
  return row
})
