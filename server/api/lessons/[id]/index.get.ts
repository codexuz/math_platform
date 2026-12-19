import { and, asc, eq } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** A video lesson: its blocks (none while locked), where the student stopped, its problems and its neighbours. */
export default defineEventHandler(async (event) => {
  const { id: userId } = await requireUser(event)
  const { lang } = queryValid(event, Query)
  const id = idParam(getRouterParam(event, 'id'))
  const { lesson, course, admin, locked } = await openLesson(userId, id)
  const db = useDb()
  const siblings = await db.select({ id: schema.lessons.id }).from(schema.lessons)
    .where(and(eq(schema.lessons.courseId, course.id), admin ? undefined : eq(schema.lessons.status, 'published')))
    .orderBy(asc(schema.lessons.position), asc(schema.lessons.id))
  const at = siblings.findIndex(s => s.id === id)
  const [progress] = await db.select().from(schema.lessonProgress).where(and(eq(schema.lessonProgress.userId, userId), eq(schema.lessonProgress.lessonId, id)))
  const blocks = locked ? [] : await studentBlocks(await lessonBlocks(id), lang)
  const tried = (await lessonTries(userId, [id])).get(id) ?? null
  const solved = await lessonsSolved(userId, [id])
  const diag = !locked && lesson.diagnosticTestId ? (await diagnostics(userId, [lesson.diagnosticTestId], admin)).get(lesson.diagnosticTestId) ?? null : null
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
    diagnostic: diag
  } satisfies LessonView
})
