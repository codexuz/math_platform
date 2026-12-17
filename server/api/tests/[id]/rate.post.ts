import { z } from 'zod'
import { and, eq, isNotNull } from 'drizzle-orm'

const Body = z.object({ stars: z.number().int().min(1).max(5) })

/** Rates a test 1–5 stars, once the student has finished it; rating again replaces the stars. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const testId = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(testId) || testId <= 0) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const { stars } = await readValid(event, Body)
  const db = useDb()
  const [done] = await db.select({ id: schema.attempts.id }).from(schema.attempts)
    .where(and(eq(schema.attempts.userId, user.id), eq(schema.attempts.testId, testId), isNotNull(schema.attempts.finishedAt))).limit(1)
  if (!done) throw createError({ statusCode: 409, statusMessage: 'not_taken' })
  await db.insert(schema.testRatings).values({ userId: user.id, testId, stars })
    .onConflictDoUpdate({ target: [schema.testRatings.userId, schema.testRatings.testId], set: { stars, createdAt: new Date() } })
  return { ok: true }
})
