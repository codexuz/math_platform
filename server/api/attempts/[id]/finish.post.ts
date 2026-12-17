export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  const attempt = await finishAttempt(await ownAttempt(user.id, id))
  return { id: attempt.id, mode: attempt.mode, correct: attempt.correct, total: attempt.questionIds.length, xp: attempt.xp, score: attempt.score }
})
