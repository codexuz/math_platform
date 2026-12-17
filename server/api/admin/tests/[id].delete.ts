import { eq, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const db = useDb()
  const [{ n } = { n: 0 }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.attempts).where(eq(schema.attempts.testId, id))
  if (n > 0) throw createError({ statusCode: 409, statusMessage: 'Students have taken this test. Set it to draft instead.' })
  await db.delete(schema.tests).where(eq(schema.tests.id, id))
  return { ok: true }
})
