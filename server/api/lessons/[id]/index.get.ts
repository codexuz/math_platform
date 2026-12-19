import { and, asc, desc, eq } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** A lesson to study: its blocks (none while locked), where the student stopped, and its neighbours. */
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
  const topic = lesson.topicId ? (await db.select({ id: schema.topics.id, name: schema.topics.name }).from(schema.topics).where(eq(schema.topics.id, lesson.topicId)))[0] : undefined
  const raw = locked ? [] : await lessonBlocks(id)
  // Each exercise's latest try, open or finished, so the step can resume it or show the score.
  const tries = raw.some(b => b.data.kind === 'exercise')
    ? await db.select({ id: schema.attempts.id, questionIds: schema.attempts.questionIds, finishedAt: schema.attempts.finishedAt, correct: schema.attempts.correct })
        .from(schema.attempts).where(and(eq(schema.attempts.userId, userId), eq(schema.attempts.mode, 'lesson'), eq(schema.attempts.lessonId, id)))
        .orderBy(desc(schema.attempts.id))
    : []
  const blocks = (await studentBlocks(raw, lang)).map((b, i) => {
    const d = raw[i]!.data
    if (b.kind !== 'exercise' || d.kind !== 'exercise') return b
    const a = tries.find(x => x.questionIds.some(q => d.questionIds.includes(q)))
    return { ...b, attempt: a ? { id: a.id, finished: !!a.finishedAt, correct: a.correct, total: a.questionIds.length } : null }
  })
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
    done: !!progress?.completedAt,
    prev: siblings[at - 1]?.id ?? null,
    next: siblings[at + 1]?.id ?? null,
    topic: topic ? { id: topic.id, name: pickLang(topic.name, lang) || topic.name.uz } : null
  }
})
