import { and, eq, isNull, sql } from 'drizzle-orm'
import { z } from 'zod'

const Move = z.union([z.number(), z.array(z.number().int().min(0).max(99)).max(40), z.array(z.tuple([z.number().int().min(0).max(99), z.number().int().min(0).max(99)])).max(60)])
const Body = z.object({
  /** The first move of each round, in order (null for a round that was not answered). */
  moves: z.array(Move.nullable()).max(40),
  seconds: z.number().min(0).max(3600)
})

/** Finishes a play: checks the moves, then stars, XP, coins, the streak and the next review days. */
export default defineEventHandler(async (event): Promise<PlayResult> => {
  const { id: userId } = await requireUser(event)
  const playId = idParam(getRouterParam(event, 'id'))
  const body = await readValid(event, Body)
  const db = useDb()
  return db.transaction(async (tx) => {
    // Taken in one step, so a repeated request cannot pay twice.
    const [play] = await tx.update(schema.levelPlays).set({ finishedAt: new Date() })
      .where(and(eq(schema.levelPlays.id, playId), eq(schema.levelPlays.userId, userId), isNull(schema.levelPlays.finishedAt))).returning()
    if (!play) throw createError({ statusCode: 409, statusMessage: 'finished' })
    const scored = play.rounds.map((round, i) => ({ round, move: body.moves[i] ?? null })).filter(x => x.round.game !== 'meet')
    if (body.moves.length !== play.rounds.length || scored.some(x => x.move === null)) throw createError({ statusCode: 400, statusMessage: 'moves' })
    const correct = scored.filter(x => isRight(x.round, x.move)).length
    const total = scored.length
    const stars = starsFor(correct, total)

    const [before] = play.lessonId
      ? await tx.select().from(schema.levelResults).where(and(eq(schema.levelResults.userId, userId), eq(schema.levelResults.lessonId, play.lessonId)))
      : []
    const first = !!play.lessonId && !before
    // Playing a finished level again earns half: practice is welcome, but new levels pay more.
    const earned = correct * (before ? LEVEL_XP / 2 : LEVEL_XP) + (first ? LEVEL_FINISH_XP : 0)
    const xp = earned * await xpFactor(tx, userId)
    const coins = play.lessonId ? (first ? LEVEL_COINS : 0) + (stars === 3 && (before?.stars ?? 0) < 3 ? STAR_COINS : 0) : 0

    if (play.lessonId) {
      await tx.insert(schema.levelResults).values({ userId, lessonId: play.lessonId, stars })
        .onConflictDoUpdate({ target: [schema.levelResults.userId, schema.levelResults.lessonId], set: { stars: sql`greatest(${schema.levelResults.stars}, ${stars})`, plays: sql`${schema.levelResults.plays} + 1`, finishedAt: new Date() } })
    }
    await tx.update(schema.levelPlays).set({ correct, xp, combo: longestRun(scored.map(x => isRight(x.round, x.move))) }).where(eq(schema.levelPlays.id, playId))
    await noteReviews(tx, userId, play.courseId, play.rounds.flatMap((round, i) => itemResults(round, body.moves[i] ?? null)))
    const [old] = await tx.select({ day: schema.users.lastActiveDay }).from(schema.users).where(eq(schema.users.id, userId))
    await touchDay(tx, userId, { solved: total, correct, xp, seconds: Math.min(body.seconds, total * 90) })
    const [u] = await tx.update(schema.users).set({ coins: sql`${schema.users.coins} + ${coins}` }).where(eq(schema.users.id, userId)).returning({ streak: schema.users.streak })

    let chest = false
    if (first) {
      const [left] = await tx.select({ n: sql<number>`count(*)::int` }).from(schema.lessons)
        .where(and(
          sql`${schema.lessons.unitId} = (select unit_id from lessons where id = ${play.lessonId})`,
          eq(schema.lessons.status, 'published'),
          sql`not exists (select 1 from level_results r where r.lesson_id = ${schema.lessons.id} and r.user_id = ${userId})`,
          sql`not (${schema.lessons.kind} = 'topic' and exists (select 1 from attempts a where a.lesson_id = ${schema.lessons.id} and a.user_id = ${userId} and a.mode = 'lesson' and a.finished_at is not null))`
        ))
      chest = left?.n === 0
    }
    return { correct, total, stars, xp, coins, streak: u?.streak ?? 0, streakUp: old?.day !== tashkentDay(), chest }
  })
})
