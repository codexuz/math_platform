import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const body = await readValid(event, TestBody)
  await assertTest(body)
  const [row] = await useDb().update(schema.tests).set(body).where(eq(schema.tests.id, id)).returning({ id: schema.tests.id })
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return row
})
