import { eq } from 'drizzle-orm'

/** One finished try at an exercise or a test with every answer, for a teacher to read and mark. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const db = useDb()
  const [row] = await db.select({ attempt: schema.attempts, name: schema.users.name, grade: schema.users.grade }).from(schema.attempts)
    .innerJoin(schema.users, eq(schema.users.id, schema.attempts.userId)).where(eq(schema.attempts.id, id))
  if (!row?.attempt.finishedAt || !row.attempt.lessonId) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const [x, questions, answers, [step]] = await Promise.all([
    exerciseOf(row.attempt), attemptQuestions(row.attempt), attemptAnswers(id),
    db.select({ title: schema.lessons.title }).from(schema.lessons).where(eq(schema.lessons.id, row.attempt.lessonId))
  ])
  return {
    id, name: row.name, grade: row.grade, at: row.attempt.finishedAt.toISOString(), late: row.attempt.late, waiting: row.attempt.waiting, feedback: row.attempt.feedback ?? '',
    percent: row.attempt.score?.scaled ?? null, exercise: x ? exerciseName(x, 'uz') : step?.title.uz ?? '', lessonId: row.attempt.lessonId, material: x ? materialView(x, 'uz', true) : null,
    questions: questions.map((q) => {
      const a = answers.find(v => v.questionId === q.id)
      const text = pickLang(q.content, 'uz')
      return {
        id: q.id, type: q.type, question: toPublic(q, 'uz'), key: choiceKey(q.answer), given: a?.given ?? null, answer: describeAnswer(q.answer, q.type, text, 'uz'), solution: text.solution ?? '',
        written: q.type === 'essay', rubric: q.answer.kind === 'essay' ? q.answer.rubric ?? null : null, marked: a?.marked ?? true, share: a?.share ?? 0, feedback: a?.feedback ?? '', suggestion: a?.suggestion ?? null
      }
    })
  }
})
