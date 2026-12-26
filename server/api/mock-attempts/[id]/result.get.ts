import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** A finished mock test: score, time and every question with its solution. */
export default defineEventHandler(async (event): Promise<AttemptResult> => {
  const user = await requireUser(event)
  const { lang } = queryValid(event, Query)
  const a = await closeMockIfExpired(await ownMockTry(user.id, idParam(getRouterParam(event, 'id'))))
  if (!a.finishedAt) throw createError({ statusCode: 409, statusMessage: 'not_finished' })
  const [questions, answers, { title, minutes }] = await Promise.all([mockTryQuestions(a), mockTryAnswers(a.id), mockTryTitle(a, lang)])
  return {
    id: a.id, mode: 'test', title, mock: { id: a.mockId }, lesson: null, exercise: null,
    percent: a.score?.scaled ?? 0, timeMin: minutes, startedAt: a.startedAt.toISOString(),
    seconds: Math.round((Math.min(a.finishedAt.getTime(), a.deadlineAt.getTime()) - a.startedAt.getTime()) / 1000),
    correct: a.correct, total: a.questionIds.length, answered: answers.filter(x => !isBlank(x.given)).length, xp: a.xp, score: a.score,
    items: resultItems(questions, answers, lang)
  }
})
