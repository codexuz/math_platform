import { asc, eq } from 'drizzle-orm'

/** A mock test for its page in the builder: its fields, its course and levels, and its questions. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { mock, course } = await mockInCourse(idParam(getRouterParam(event, 'id')))
  const db = useDb()
  const q = schema.mockQuestions
  const [levels, questions] = await Promise.all([
    db.select({ id: schema.courseLevels.id, title: schema.courseLevels.title }).from(schema.courseLevels).where(eq(schema.courseLevels.courseId, course.id)).orderBy(asc(schema.courseLevels.position), asc(schema.courseLevels.id)),
    db.select({ id: q.id, points: q.points, type: q.type, content: q.content, answer: q.answer, difficulty: q.difficulty }).from(q).where(eq(q.mockId, mock.id)).orderBy(asc(q.position), asc(q.id))
  ])
  return {
    ai: !!(await aiSettings()).provider,
    mock: { id: mock.id, levelId: mock.levelId, title: mock.title, summary: mock.summary, minutes: mock.minutes, premium: mock.premium, status: mock.status, questionIds: questions.map(x => x.id) },
    course: { id: course.id, title: course.title, subject: course.subject, status: course.status },
    levels,
    questions: Object.fromEntries(questions.map(x => [x.id, { ...x, stem: x.content.uz.stem }]))
  }
})
