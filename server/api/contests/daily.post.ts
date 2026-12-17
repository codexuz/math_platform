import { and, eq } from 'drizzle-orm'

/** Opens today's challenge for the student (one go per day) and returns the play. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  const day = tashkentDay()
  const db = useDb()
  const questionIds = await dailyQuestions(day)
  await db.insert(schema.plays).values({ userId: id, kind: 'daily', ref: day, questionIds }).onConflictDoNothing()
  const [play] = await db.select({ id: schema.plays.id }).from(schema.plays)
    .where(and(eq(schema.plays.userId, id), eq(schema.plays.kind, 'daily'), eq(schema.plays.ref, day)))
  return { id: play!.id }
})
