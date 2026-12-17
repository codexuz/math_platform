import { and, asc, desc, eq, gte, isNotNull, sql } from 'drizzle-orm'

/** The contests page: today's challenge (mine and the top), my best quick-game scores, my rooms. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  const db = useDb()
  const day = tashkentDay()
  const board = await db.select({ userId: schema.plays.userId, name: schema.users.name, score: schema.plays.score, correct: schema.plays.correct })
    .from(schema.plays).innerJoin(schema.users, eq(schema.users.id, schema.plays.userId))
    .where(and(eq(schema.plays.kind, 'daily'), eq(schema.plays.ref, day), isNotNull(schema.plays.finishedAt)))
    .orderBy(desc(schema.plays.score), asc(schema.plays.finishedAt))
  const [mine] = await db.select().from(schema.plays)
    .where(and(eq(schema.plays.userId, id), eq(schema.plays.kind, 'daily'), eq(schema.plays.ref, day)))
  const rank = board.findIndex(b => b.userId === id)
  const bests = await db.select({ kind: schema.plays.kind, best: sql<number>`max(${schema.plays.score})::int`, plays: sql<number>`count(*)::int` })
    .from(schema.plays)
    .where(and(eq(schema.plays.userId, id), sql`${schema.plays.kind} in ('speed', 'truefalse', 'compare')`))
    .groupBy(schema.plays.kind)
  const weekFrom = new Date(`${weekStart(day)}T00:00:00+05:00`)
  const [players = { n: 0 }] = await db.select({ n: sql<number>`count(distinct ${schema.plays.userId})::int` }).from(schema.plays)
    .where(gte(schema.plays.startedAt, weekFrom))
  return {
    daily: {
      day,
      size: DAILY_SIZE,
      seconds: DAILY_SECONDS,
      coins: DAILY_COINS,
      players: board.length,
      mine: mine ? { id: mine.id, finished: !!mine.finishedAt, score: mine.score, correct: mine.correct, rank: rank >= 0 ? rank + 1 : null } : null,
      top: board.slice(0, 5).map((b, i) => ({ rank: i + 1, name: b.name, score: b.score, correct: b.correct, me: b.userId === id }))
    },
    games: GAMES.map(g => ({ ...g, best: bests.find(b => b.kind === g.key)?.best ?? null, plays: bests.find(b => b.kind === g.key)?.plays ?? 0 })),
    weekPlayers: players.n
  }
})
