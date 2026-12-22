import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const [row] = await useDb().update(schema.courseLevels).set(await readValid(event, LevelBody)).where(eq(schema.courseLevels.id, id)).returning({ id: schema.courseLevels.id })
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return row
})
