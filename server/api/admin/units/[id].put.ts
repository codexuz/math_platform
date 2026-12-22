import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const [row] = await useDb().update(schema.units).set(await readValid(event, UnitBody)).where(eq(schema.units.id, id)).returning({ id: schema.units.id })
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return row
})
