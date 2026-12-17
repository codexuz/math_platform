import { z } from 'zod'
import { and, desc, eq, gte, sql } from 'drizzle-orm'

const Query = z.object({ game: z.enum(['speed', 'truefalse', 'compare']), period: z.enum(PERIODS).default('week') })

/** Best score per student in a quick game for a period. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  const { game, period } = queryValid(event, Query)
  const from = new Date(`${periodStart(period, tashkentDay())}T00:00:00+05:00`)
  const best = sql<number>`max(${schema.plays.score})::int`
  const rows = await useDb().select({ userId: schema.plays.userId, name: schema.users.name, score: best })
    .from(schema.plays).innerJoin(schema.users, eq(schema.users.id, schema.plays.userId))
    .where(and(eq(schema.plays.kind, game), gte(schema.plays.startedAt, from)))
    .groupBy(schema.plays.userId, schema.users.name)
    .orderBy(desc(best), schema.plays.userId)
  const list = rows.map((r, i) => ({ rank: i + 1, name: r.name, score: r.score, me: r.userId === id }))
  return { rows: list.slice(0, 20), me: list.find(r => r.me) ?? null }
})
