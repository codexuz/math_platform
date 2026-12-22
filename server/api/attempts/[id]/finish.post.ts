/** Hands a try in. One at an exercise says whether it passed and what that did to its lesson. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  const before = await ownAttempt(user.id, id)
  const attempt = await finishAttempt(before)
  const settled = attempt.lessonId && !before.finishedAt ? await settleLesson(user.id, attempt.lessonId) : null
  const x = await exerciseOf(attempt)
  const percent = attempt.score?.scaled ?? percentOf(attempt.correct, attempt.questionIds.length)
  return {
    id: attempt.id, mode: attempt.mode, exerciseId: attempt.exerciseId, lessonId: attempt.lessonId,
    correct: attempt.correct, total: attempt.questionIds.length, xp: attempt.xp, score: attempt.score,
    percent, stars: starsOf(percent), pass: x?.settings.pass ?? 0, waiting: attempt.waiting, passed: !attempt.waiting && (!x || passes(percent, x.settings)),
    lesson: settled?.lesson ?? false, coins: settled?.coins ?? 0, chest: settled?.chest ?? false
  }
})
