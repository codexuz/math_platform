import { and, asc, eq, inArray } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/**
 * A topic: what its page shows (as on Ziyoly: the sample problem, its chapter's topics) and its
 * video lesson's blocks (none while locked), where the student stopped, its problems and neighbours.
 */
export default defineEventHandler(async (event) => {
  const { id: userId } = await requireUser(event)
  const { lang } = queryValid(event, Query)
  const id = idParam(getRouterParam(event, 'id'))
  const { lesson, course, admin, locked } = await openLesson(userId, id)
  const db = useDb()
  const siblings = await db.select({ id: schema.lessons.id, title: schema.lessons.title, section: schema.lessons.section, assessment: schema.lessons.assessment, problems: schema.lessons.questionIds })
    .from(schema.lessons)
    .where(and(eq(schema.lessons.courseId, course.id), admin ? undefined : eq(schema.lessons.status, 'published')))
    .orderBy(asc(schema.lessons.position), asc(schema.lessons.id))
  const at = siblings.findIndex(s => s.id === id)
  const [progress] = await db.select().from(schema.lessonProgress).where(and(eq(schema.lessonProgress.userId, userId), eq(schema.lessonProgress.lessonId, id)))
  const blocks = locked ? [] : await studentBlocks(await lessonBlocks(id), lang)
  const tried = (await lessonTries(userId, [id])).get(id) ?? null

  // The chapter: the run of topics around this one that share its section, numbered like the course page.
  let n = 0
  let start = 0
  siblings.forEach((s, i) => {
    if (i === 0 || s.section !== siblings[i - 1]!.section) {
      if (i <= at) {
        n++
        start = i
      }
    }
  })
  let end = start
  while (end + 1 < siblings.length && siblings[end + 1]!.section === siblings[start]!.section) end++
  const run = siblings.slice(start, end + 1)
  const solved = await lessonsSolved(userId, run.map(s => s.id))

  // The sample problem: the first published one, without its answer.
  let sample: PublicQuestion | null = null
  if (!locked && lesson.questionIds.length) {
    const rows = await db.select({ id: schema.questions.id, type: schema.questions.type, topicId: schema.questions.topicId, content: schema.questions.content })
      .from(schema.questions).where(and(inArray(schema.questions.id, lesson.questionIds), eq(schema.questions.status, 'published')))
    const first = lesson.questionIds.map(q => rows.find(r => r.id === q)).find(Boolean)
    if (first) sample = toPublic(first, lang)
  }

  return {
    id: lesson.id,
    course: { slug: course.slug, title: pickLang(course.title, lang) || course.title.uz },
    section: lesson.section,
    title: pickLang(lesson.title, lang) || lesson.title.uz,
    summary: lesson.summary ? pickLang(lesson.summary, lang) || lesson.summary.uz : null,
    number: at + 1,
    total: siblings.length,
    durationSec: lesson.durationSec,
    locked,
    draft: lesson.status !== 'published' || course.status !== 'published',
    blocks,
    positions: progress?.positions ?? {},
    // Done means the topic's problems were finished once; watching the video does not count.
    done: lesson.questionIds.length > 0 && solved.has(id),
    prev: siblings[at - 1]?.id ?? null,
    next: siblings[at + 1]?.id ?? null,
    problems: { count: lesson.questionIds.length, try: tried },
    assessment: lesson.assessment,
    sample,
    chapter: {
      n,
      title: lesson.section,
      topics: run.map(s => ({ id: s.id, title: pickLang(s.title, lang) || s.title.uz, assessment: s.assessment, done: s.problems.length > 0 && solved.has(s.id) }))
    }
  } satisfies LessonView
})
