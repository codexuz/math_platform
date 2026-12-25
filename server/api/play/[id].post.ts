import { and, eq, isNull, sql } from 'drizzle-orm'
import { z } from 'zod'

/** An option, what was typed, options or tiles, or the pairs tried. */
const Move = z.union([z.number(), z.string().max(300), z.array(z.number().int().min(0).max(99)).max(40), z.array(z.tuple([z.number().int().min(0).max(99), z.number().int().min(0).max(99)])).max(60)])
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
  const { lessonId, coins, ...result } = await db.transaction(async (tx) => {
    // Taken in one step, so a repeated request cannot pay twice.
    const [play] = await tx.update(schema.levelPlays).set({ finishedAt: new Date() })
      .where(and(eq(schema.levelPlays.id, playId), eq(schema.levelPlays.userId, userId), isNull(schema.levelPlays.finishedAt))).returning()
    if (!play) throw createError({ statusCode: 409, statusMessage: 'finished' })
    const scored = play.rounds.map((round, i) => ({ round, move: body.moves[i] ?? null })).filter(x => x.round.game !== 'meet')
    if (body.moves.length !== play.rounds.length || scored.some(x => x.move === null)) throw createError({ statusCode: 400, statusMessage: 'moves' })
    const correct = scored.filter(x => isRight(x.round, x.move)).length
    const total = scored.length
    const stars = starsFor(correct, total)

    const [x] = play.exerciseId ? await tx.select().from(schema.exercises).where(eq(schema.exercises.id, play.exerciseId)) : []
    // An exercise keeps its own result; a review step keeps one for the step.
    const [before] = x
      ? (await tx.select({ percent: schema.exerciseResults.percent }).from(schema.exerciseResults).where(and(eq(schema.exerciseResults.userId, userId), eq(schema.exerciseResults.exerciseId, x.id)))).map(r => ({ stars: starsOf(r.percent) }))
      : play.lessonId
        ? await tx.select({ stars: schema.levelResults.stars }).from(schema.levelResults).where(and(eq(schema.levelResults.userId, userId), eq(schema.levelResults.lessonId, play.lessonId)))
        : []
    const first = !!play.lessonId && !before
    // Playing a finished lesson again earns half: practice is welcome, but new lessons pay more.
    const earned = correct * (before ? LEVEL_XP / 2 : LEVEL_XP) + (first ? LEVEL_FINISH_XP : 0)
    const xp = earned * await xpFactor(tx, userId)
    const percent = percentOf(correct, total)
    // Finishing a lesson pays its coins (settleLesson); a review step pays here.
    const coins = play.lessonId && !x ? (first ? LEVEL_COINS : 0) + (stars === 3 && (before?.stars ?? 0) < 3 ? STAR_COINS : 0) : 0

    if (x) {
      await noteResult(tx, userId, x, percent)
    } else if (play.lessonId) {
      await tx.insert(schema.levelResults).values({ userId, lessonId: play.lessonId, stars })
        .onConflictDoUpdate({ target: [schema.levelResults.userId, schema.levelResults.lessonId], set: { stars: sql`greatest(${schema.levelResults.stars}, ${stars})`, plays: sql`${schema.levelResults.plays} + 1`, finishedAt: new Date() } })
    }
    await tx.update(schema.levelPlays).set({ correct, xp, combo: longestRun(scored.map(x => isRight(x.round, x.move))) }).where(eq(schema.levelPlays.id, playId))
    await noteReviews(tx, userId, play.courseId, play.rounds.flatMap((round, i) => itemResults(round, body.moves[i] ?? null)))
    const [old] = await tx.select({ day: schema.users.lastActiveDay }).from(schema.users).where(eq(schema.users.id, userId))
    await touchDay(tx, userId, { solved: total, correct, xp, seconds: Math.min(body.seconds, total * 90) })
    const [u] = await tx.update(schema.users).set({ coins: sql`${schema.users.coins} + ${coins}` }).where(eq(schema.users.id, userId)).returning({ streak: schema.users.streak })

    return { correct, total, stars, xp, coins, streak: u?.streak ?? 0, streakUp: old?.day !== tashkentDay(), percent, passed: !x || passes(percent, x.settings), lessonId: play.lessonId }
  })
  const settled = lessonId ? await settleLesson(userId, lessonId) : { lesson: false, course: false, coins: 0, chest: false }
  return { ...result, ...settled, coins: coins + settled.coins }
})
