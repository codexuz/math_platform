import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** A finished paper: score, time, accuracy by topic, and every question with its solution. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  const { lang } = queryValid(event, Query)
  const attempt = await closeIfExpired(await ownAttempt(user.id, id))
  if (!attempt.finishedAt) throw createError({ statusCode: 409, statusMessage: 'not_finished' })
  const db = useDb()
  const questions = await questionsByIds(attempt.questionIds)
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
  let template: string | null = null
  let sections: ReturnType<typeof groupSections> = []
  let rated: number | null = null
  if (attempt.testId) {
    const test = await db.query.tests.findFirst({ where: (t, { eq }) => eq(t.id, attempt.testId!) })
    title = test?.title ?? ''
    const tpl = await getTemplate(test?.exam ?? 'pm-screen')
    if (test) title = `${test.title} — ${pickLang(tpl.name, lang)}`
    timeMin = tpl.timeMin
    template = tpl.key
    sections = groupSections(tpl.sections, lang)
    const [r] = await db.select({ stars: schema.testRatings.stars }).from(schema.testRatings)
      .where(and(eq(schema.testRatings.userId, user.id), eq(schema.testRatings.testId, attempt.testId)))
    rated = r?.stars ?? null
  }
  // A topic's test: the topic's name, its time limit and its course (to go back to).
  let lesson: { course: { slug: string, title: string }, title: string } | null = null
  if (attempt.lessonId && !attempt.testId) {
    const [l] = await db.select({ title: schema.lessons.title, minutes: schema.lessons.testMinutes, course: { slug: schema.courses.slug, title: schema.courses.title } }).from(schema.lessons)
      .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId))
      .where(eq(schema.lessons.id, attempt.lessonId))
    if (l) {
      title = pickLang(l.title, lang) || l.title.uz
      timeMin = l.minutes
      lesson = { course: { slug: l.course.slug, title: pickLang(l.course.title, lang) || l.course.title.uz }, title }
    }
  }
  const end = Math.min(attempt.finishedAt.getTime(), attempt.deadlineAt?.getTime() ?? Infinity)
  return {
    id: attempt.id,
    mode: attempt.mode,
    title,
    testId: attempt.testId,
    lesson,
    template,
    sections,
    rated,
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
        key: choiceKey(q.answer),
        given: describeGiven(a?.given, q.type),
        blank: isBlank(a?.given),
        correct: a?.correct ?? false,
        share: a?.share ?? 0,
        answer: describeAnswer(q.answer, q.type, text),
        solution: text.solution ?? ''
      }
    })
  }
})
