/** Hands a mock test in and scores it. */
export default defineEventHandler(async (event): Promise<Finished> => {
  const user = await requireUser(event)
  const a = await finishMock(await ownMockTry(user.id, idParam(getRouterParam(event, 'id'))))
  const percent = a.score?.scaled ?? 0
  return {
    id: a.id, mode: 'test', exerciseId: null, lessonId: null, correct: a.correct, total: a.questionIds.length, xp: a.xp,
    percent, stars: starsOf(percent), pass: 0, waiting: false, passed: true, lesson: false, coins: 0, chest: false
  }
})
