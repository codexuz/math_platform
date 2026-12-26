import { eq } from 'drizzle-orm'

/** Deletes a mock test with its questions and learners' tries at it. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  await useDb().delete(schema.mockTests).where(eq(schema.mockTests.id, idParam(getRouterParam(event, 'id'))))
  return { ok: true }
})
