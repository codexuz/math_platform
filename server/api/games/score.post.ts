import { z } from 'zod'
import { and, desc, eq, gte, sql } from 'drizzle-orm'
import { randomUUID } from 'node:crypto'

const Body = z.object({
  game: z.enum(['speed', 'truefalse', 'compare']),
  correct: z.number().int().min(0).max(GAME_MAX_CORRECT),
  wrong: z.number().int().min(0).max(200)
})

/**
 * Saves a quick maths game (played in the browser). Score = right answers × 10 − wrong × 5.
 * XP is 1 per right answer, at most GAME_XP_DAY a day across all games.
 */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  limit(`game:${id}`, 40, 60 * 60_000)
  const body = await readValid(event, Body)
  const db = useDb()
  const score = Math.max(0, body.correct * 10 - body.wrong * 5)
  const dayFrom = new Date(`${tashkentDay()}T00:00:00+05:00`)
  const [today = { xp: 0 }] = await db.select({ xp: sql<number>`coalesce(sum(${schema.plays.xp}), 0)::int` }).from(schema.plays)
    .where(and(eq(schema.plays.userId, id), sql`${schema.plays.kind} in ('speed', 'truefalse', 'compare')`, gte(schema.plays.startedAt, dayFrom)))
  const xp = Math.max(0, Math.min(body.correct, GAME_XP_DAY - today.xp)) * await xpFactor(db, id)
  const [prev] = await db.select({ best: schema.plays.score }).from(schema.plays)
    .where(and(eq(schema.plays.userId, id), eq(schema.plays.kind, body.game))).orderBy(desc(schema.plays.score)).limit(1)
  await db.transaction(async (tx) => {
    await tx.insert(schema.plays).values({ userId: id, kind: body.game, ref: randomUUID(), score, correct: body.correct, total: body.correct + body.wrong, xp, finishedAt: new Date() })
    await touchDay(tx, id, { xp, seconds: 60 })
  })
  return { score, xp, best: Math.max(score, prev?.best ?? 0), record: score > (prev?.best ?? 0) }
})
