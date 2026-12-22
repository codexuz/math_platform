import { eq } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** A finished session: score, time, accuracy by topic, and every question with its solution. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  const { lang } = queryValid(event, Query)
  const attempt = await closeIfExpired(await ownAttempt(user.id, id))
  if (!attempt.finishedAt) throw createError({ statusCode: 409, statusMessage: 'not_finished' })
  const db = useDb()
  const questions = await attemptQuestions(attempt)
  const x = await exerciseOf(attempt)
  // An exercise may keep its answers until it is due, or for good.
  const open = !x || answersOpen(x.settings, x.dueAt)
  const answers = await attemptAnswers(attempt.id)
  const byQ = new Map(answers.map(a => [a.questionId, a]))
  const topicRows = await db.select({ id: schema.topics.id, name: schema.topics.name }).from(schema.topics)
  const topicName = new Map(topicRows.map(t => [t.id, pickLang(t.name, lang)]))

  const perTopic = new Map<number, { topicId: number, name: string, total: number, earned: number }>()
  for (const q of questions) {
    const row = perTopic.get(q.topicId) ?? { topicId: q.topicId, name: topicName.get(q.topicId) ?? '', total: 0, earned: 0 }
    row.total++
    row.earned += byQ.get(q.id)?.share ?? 0
    perTopic.set(q.topicId, row)
  }
  let title = ''
  let timeMin: number | null = null
  // The step of the course it belongs to: its name, its time limit and its course (to go back to).
  let lesson: { id: number, course: { slug: string, title: string }, title: string } | null = null
  if (attempt.lessonId) {
    const [l] = await db.select({ title: schema.lessons.title, minutes: schema.lessons.testMinutes, course: { slug: schema.courses.slug, title: schema.courses.title } }).from(schema.lessons)
      .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId))
      .where(eq(schema.lessons.id, attempt.lessonId))
    if (l) {
      title = pickLang(l.title, lang) || l.title.uz
      timeMin = x ? x.settings.minutes : l.minutes
      lesson = { id: attempt.lessonId, course: { slug: l.course.slug, title: pickLang(l.course.title, lang) || l.course.title.uz }, title }
    }
  }
  if (x) title = exerciseName(x, lang)
  const percent = attempt.score?.scaled ?? percentOf(attempt.correct, attempt.questionIds.length)
  const end = Math.min(attempt.finishedAt.getTime(), attempt.deadlineAt?.getTime() ?? Infinity)
  return {
    id: attempt.id,
    mode: attempt.mode,
    title,
    lesson,
    exercise: x && {
      id: x.id, form: x.form, pass: x.settings.pass, passed: !attempt.waiting && passes(percent, x.settings), waiting: attempt.waiting, late: attempt.late, feedback: attempt.feedback,
      answers: open, opensAt: !open && x.settings.answers === 'due' ? x.dueAt?.toISOString() ?? null : null, material: materialView(x, lang, open)
    },
    percent,
    timeMin,
    startedAt: attempt.startedAt.toISOString(),
    seconds: Math.round((end - attempt.startedAt.getTime()) / 1000),
    correct: attempt.correct,
    total: attempt.questionIds.length,
    answered: answers.filter(a => !isBlank(a.given)).length,
    xp: attempt.xp,
    score: attempt.score,
    topics: [...perTopic.values()].map(t => ({ ...t, accuracy: t.total ? Math.round((t.earned / t.total) * 100) : 0 })).sort((a, b) => a.accuracy - b.accuracy),
    items: questions.map((q, i) => {
      const a = byQ.get(q.id)
      const text = pickLang(q.content, lang)
      return {
        n: i + 1,
        question: toPublic(q, lang),
        topic: topicName.get(q.topicId) ?? '',
        givenRaw: a?.given ?? null,
        key: open ? choiceKey(q.answer) : null,
        given: describeGiven(a?.given, q.type, text, lang),
        blank: isBlank(a?.given),
        correct: a?.correct ?? false,
        share: a?.share ?? 0,
        waiting: !!a && !a.marked,
        feedback: a?.feedback ?? null,
        answer: open ? describeAnswer(q.answer, q.type, text, lang) : '',
        solution: open ? text.solution ?? '' : ''
      }
    })
  }
})
