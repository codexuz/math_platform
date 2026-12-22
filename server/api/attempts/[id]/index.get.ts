import { eq, inArray } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** A session to work on: its questions (no answers), what was answered so far and the time left. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  const { lang } = queryValid(event, Query)
  const attempt = await closeIfExpired(await ownAttempt(user.id, id))
  const questions = await attemptQuestions(attempt)
  const x = await exerciseOf(attempt)
  const answers = await attemptAnswers(attempt.id)
  const practice = attempt.mode !== 'test'
  const qById = new Map(questions.map(q => [q.id, q]))
  let title = ''
  // A step of a course: the course, for the breadcrumb and the way back.
  let lesson: { id: number, course: { slug: string, title: string }, title: string } | null = null
  if (attempt.lessonId) {
    const [l] = await useDb().select({ title: schema.lessons.title, course: { slug: schema.courses.slug, title: schema.courses.title } }).from(schema.lessons)
      .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId))
      .where(eq(schema.lessons.id, attempt.lessonId))
    if (l) {
      title = pickLang(l.title, lang) || l.title.uz
      lesson = { id: attempt.lessonId, course: { slug: l.course.slug, title: pickLang(l.course.title, lang) || l.course.title.uz }, title }
    }
  }
  if (x) title = exerciseName(x, lang)
  const topicIds = [...new Set(questions.map(q => q.topicId))]
  const topicRows = topicIds.length ? await useDb().select({ id: schema.topics.id, name: schema.topics.name }).from(schema.topics).where(inArray(schema.topics.id, topicIds)) : []
  return {
    id: attempt.id,
    mode: attempt.mode,
    lessonId: attempt.lessonId,
    lesson,
    title,
    /** A try at an exercise: its rules, and what its questions are about. */
    exercise: x && { id: x.id, form: x.form, pass: x.settings.pass, answers: x.settings.answers, material: materialView(x, lang, false) },
    topics: Object.fromEntries(topicRows.map(t => [t.id, pickLang(t.name, lang)])),
    finished: !!attempt.finishedAt,
    deadline: attempt.deadlineAt?.toISOString() ?? null,
    startedAt: attempt.startedAt.toISOString(),
    now: new Date().toISOString(),
    questions: questions.map(q => toPublic(q, lang)),
    answers: answers.map((a) => {
      const q = qById.get(a.questionId)
      const base = { questionId: a.questionId, given: a.given, flagged: a.flagged, waiting: !a.marked }
      if (!practice || !q) return base
      const r = markAnswer(q.answer, a.given)
      return { ...base, correct: a.correct, share: a.share, parts: r.parts, answer: describeAnswer(q.answer, q.type, pickLang(q.content, lang), lang), solution: pickLang(q.content, lang).solution ?? '', key: choiceKey(q.answer) }
    })
  }
})
