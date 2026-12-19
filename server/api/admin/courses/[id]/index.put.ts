import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const body = await readValid(event, CourseBody)
  if (body.diagnosticTestId) {
    const [test] = await useDb().select({ id: schema.tests.id }).from(schema.tests).where(eq(schema.tests.id, body.diagnosticTestId))
    if (!test) throw createError({ statusCode: 400, statusMessage: 'That test does not exist.' })
  }
  try {
    const [row] = await useDb().update(schema.courses).set(body).where(eq(schema.courses.id, id)).returning({ id: schema.courses.id })
    if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
    return row
  } catch (e) {
    if ((e as { statusCode?: number }).statusCode) throw e
    throw createError({ statusCode: 409, statusMessage: 'That slug is taken.' })
  }
})
