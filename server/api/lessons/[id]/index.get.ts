import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** A lesson's lecture: its blocks and where the student stopped. */
export default defineEventHandler(async (event) => {
  const { id: userId } = await requireUser(event)
  const { lang } = queryValid(event, Query)
  const id = idParam(getRouterParam(event, 'id'))
  const { lesson, course, admin } = await reachLesson(userId, id)
  const all = await lessonBlocks(id)
  const own = await exercisesOf([id])
  const db = useDb()
  const siblings = await db.select({ id: schema.lessons.id }).from(schema.lessons)
    .innerJoin(schema.units, eq(schema.units.id, schema.lessons.unitId))
    .where(and(eq(schema.lessons.courseId, course.id), eq(schema.lessons.kind, 'lesson'), admin ? undefined : eq(schema.lessons.status, 'published')))
    .orderBy(...pathOrder)
  const [progress] = await db.select().from(schema.lessonProgress).where(and(eq(schema.lessonProgress.userId, userId), eq(schema.lessonProgress.lessonId, id)))
  return {
    id: lesson.id,
    words: wordKeys(all, own.map(x => x.game)).length,
    exercises: own.length,
    course: { slug: course.slug, title: pickLang(course.title, lang) || course.title.uz },
    title: pickLang(lesson.title, lang) || lesson.title.uz,
    summary: lesson.summary ? pickLang(lesson.summary, lang) || lesson.summary.uz : null,
    number: siblings.findIndex(s => s.id === id) + 1,
    total: siblings.length,
    durationSec: lesson.durationSec,
    locked: false,
    draft: lesson.status !== 'published' || course.status !== 'published',
    blocks: await studentBlocks(all.filter(b => b.kind !== 'words'), lang, course.subject),
    positions: progress?.positions ?? {}
  } satisfies LessonView
})
