/** Saves an answer of a mock test silently; it can be changed until the test is finished. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { questionId, given, flagged = false } = await readValid(event, AnswerBody)
  const a = await ownMockTry(user.id, idParam(getRouterParam(event, 'id')))
  if (a.finishedAt) throw createError({ statusCode: 409, statusMessage: 'finished' })
  if (!a.questionIds.includes(questionId)) throw createError({ statusCode: 400, statusMessage: 'Not in this session' })
  if ((await closeMockIfExpired(a)).finishedAt) throw createError({ statusCode: 409, statusMessage: 'time_up' })
  const [q] = await mockTryQuestions(a, questionId)
  if (!q) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const { correct, share } = markAnswer(q.answer, given)
  const set = { given, correct, share, flagged }
  await useDb().insert(schema.mockAnswers).values({ attemptId: a.id, questionId, ...set })
    .onConflictDoUpdate({ target: [schema.mockAnswers.attemptId, schema.mockAnswers.questionId], set: { ...set, answeredAt: new Date() } })
  return { saved: true }
})
