import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** A try at a mock test to work on: its questions (no answers), what was answered so far and the time left. */
export default defineEventHandler(async (event): Promise<AttemptView> => {
  const user = await requireUser(event)
  const { lang } = queryValid(event, Query)
  const a = await closeMockIfExpired(await ownMockTry(user.id, idParam(getRouterParam(event, 'id'))))
  const [questions, answers, { title }] = await Promise.all([mockTryQuestions(a), mockTryAnswers(a.id), mockTryTitle(a, lang)])
  return {
    id: a.id, mode: 'test', mock: { id: a.mockId }, exercise: null, title, finished: !!a.finishedAt,
    deadline: a.deadlineAt.toISOString(), startedAt: a.startedAt.toISOString(), now: new Date().toISOString(),
    questions: questions.map(q => toPublic(q, lang)),
    answers: answers.map(x => ({ questionId: x.questionId, given: x.given, flagged: x.flagged }))
  }
})
