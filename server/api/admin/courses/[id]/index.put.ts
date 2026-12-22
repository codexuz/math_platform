import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const [row] = await useDb().update(schema.courses).set(await readValid(event, CourseBody)).where(eq(schema.courses.id, id)).returning({ id: schema.courses.id })
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return row
})
