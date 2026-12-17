import { and, asc, desc, eq, isNotNull } from 'drizzle-orm'

/** A contest play: where it stands, and for the daily challenge the day's table. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  const play = await ownPlay(id, Number(getRouterParam(event, 'id')))
  const db = useDb()
  let rank: number | null = null
  let players = 0
  if (play.kind === 'daily' && play.finishedAt) {
    const board = await db.select({ userId: schema.plays.userId }).from(schema.plays)
      .where(and(eq(schema.plays.kind, 'daily'), eq(schema.plays.ref, play.ref), isNotNull(schema.plays.finishedAt)))
      .orderBy(desc(schema.plays.score), asc(schema.plays.finishedAt))
    players = board.length
    rank = board.findIndex(b => b.userId === id) + 1 || null
  }
  return {
    id: play.id,
    kind: play.kind,
    roomId: play.roomId,
    total: play.questionIds.length,
    answered: play.answers.length,
    score: play.score,
    correct: play.correct,
    xp: play.xp,
    finished: !!play.finishedAt,
    answers: play.answers.map(a => ({ correct: a.correct, points: a.points })),
    rank,
    players
  }
})
