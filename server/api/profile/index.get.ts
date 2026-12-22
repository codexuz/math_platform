import { and, eq, isNotNull, sql } from 'drizzle-orm'

/** The student's profile: totals and achievements. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  const db = useDb()
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, id))
  if (!u) throw createError({ statusCode: 401, statusMessage: 'Signed out' })
  const [mastered = { n: 0 }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.mastery)
    .where(and(eq(schema.mastery.userId, id), sql`${schema.mastery.level} >= 0.7`))
  const [lessons = { n: 0 }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.attempts)
    .where(and(eq(schema.attempts.userId, id), sql`${schema.attempts.mode} <> 'mock'`, isNotNull(schema.attempts.finishedAt)))
  const [levels = { n: 0 }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.levelResults).where(eq(schema.levelResults.userId, id))
  return {
    name: u.name,
    joined: u.createdAt.toISOString(),
    xp: u.xp,
    streak: visibleStreak(u.lastActiveDay, tashkentDay(), u.streak, u.freezes),
    bestStreak: u.bestStreak,
    coins: u.coins,
    mastered: mastered.n,
    lessons: lessons.n + levels.n,
    badges: await badgeStats(id)
  }
})
