import { eq, inArray } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** A session to work on: its questions (no answers), what was answered so far and the time left. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  const { lang } = queryValid(event, Query)
  const attempt = await closeIfExpired(await ownAttempt(user.id, id))
  const questions = await questionsByIds(attempt.questionIds)
  const answers = await attemptAnswers(attempt.id)
  const practice = attempt.mode !== 'mock'
  const qById = new Map(questions.map(q => [q.id, q]))
  let title = ''
  let template: string | null = null
  let sections: ReturnType<typeof groupSections> = []
  // A lesson's exercise: its course and step, for the breadcrumb and the way back.
  let lesson: { course: { slug: string, title: string }, blockId: number | null } | null = null
  const videos: Record<number, QuestionVideo> = {}
  if (attempt.mode === 'lesson' && attempt.lessonId) {
    const [l] = await useDb().select({ title: schema.lessons.title, course: { slug: schema.courses.slug, title: schema.courses.title } }).from(schema.lessons)
      .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId))
      .where(eq(schema.lessons.id, attempt.lessonId))
    if (l) {
      title = pickLang(l.title, lang) || l.title.uz
      const blocks = await lessonBlocks(attempt.lessonId)
      const block = blocks.find(b => b.data.kind === 'exercise' && b.data.questionIds.some(q => attempt.questionIds.includes(q)))
      lesson = { course: { slug: l.course.slug, title: pickLang(l.course.title, lang) || l.course.title.uz }, blockId: block?.id ?? null }
    }
  }
  // Practice: a video for each problem's type, offered before answering, as on Ziyoly.
  if (practice) {
    for (const q of questions) {
      const v = await problemVideo(q, lang)
      if (v) videos[q.id] = v
    }
  }
  if (attempt.testId) {
    const test = await useDb().query.tests.findFirst({ where: (t, { eq }) => eq(t.id, attempt.testId!) })
    title = test?.title ?? ''
    if (test) {
      const tpl = await getTemplate(test.exam)
      title = `${test.title} — ${pickLang(tpl.name, lang)}`
      template = tpl.key
      sections = groupSections(tpl.sections, lang)
    }
  }
  const topicIds = [...new Set(questions.map(q => q.topicId))]
  const topicRows = topicIds.length ? await useDb().select({ id: schema.topics.id, name: schema.topics.name }).from(schema.topics).where(inArray(schema.topics.id, topicIds)) : []
  return {
    id: attempt.id,
    mode: attempt.mode,
    lessonId: attempt.lessonId,
    lesson,
    videos,
    title,
    template,
    sections,
    topics: Object.fromEntries(topicRows.map(t => [t.id, pickLang(t.name, lang)])),
    finished: !!attempt.finishedAt,
    deadline: attempt.deadlineAt?.toISOString() ?? null,
    now: new Date().toISOString(),
    questions: questions.map(q => toPublic(q, lang)),
    answers: answers.map((a) => {
      const q = qById.get(a.questionId)
      const base = { questionId: a.questionId, given: a.given, flagged: a.flagged }
      if (!practice || !q) return base
      const r = markAnswer(q.answer, a.given)
      return { ...base, correct: a.correct, share: a.share, parts: r.parts, answer: describeAnswer(q.answer, q.type, pickLang(q.content, lang)), solution: pickLang(q.content, lang).solution ?? '', key: choiceKey(q.answer) }
    })
  }
})
