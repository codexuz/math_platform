import { and, asc, eq, inArray, sql } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** A course: its lessons in order (grouped by section), what each holds, and which are done. */
export default defineEventHandler(async (event) => {
  const { id: userId } = await requireUser(event)
  const { lang } = queryValid(event, Query)
  const slug = getRouterParam(event, 'slug') ?? ''
  const db = useDb()
  const [course] = await db.select().from(schema.courses).where(eq(schema.courses.slug, slug))
  const admin = await isAdmin(userId)
  if (!course || (course.status !== 'published' && !admin)) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const lessons = await db.select().from(schema.lessons)
    .where(and(eq(schema.lessons.courseId, course.id), admin ? undefined : eq(schema.lessons.status, 'published')))
    .orderBy(asc(schema.lessons.position), asc(schema.lessons.id))
  const ids = lessons.map(l => l.id)
  const kinds = ids.length
    ? await db.select({ lessonId: schema.lessonBlocks.lessonId, kind: schema.lessonBlocks.kind, n: sql<number>`count(*)::int` })
        .from(schema.lessonBlocks).where(inArray(schema.lessonBlocks.lessonId, ids)).groupBy(schema.lessonBlocks.lessonId, schema.lessonBlocks.kind)
    : []
  const done = ids.length
    ? await db.select({ lessonId: schema.lessonProgress.lessonId, completedAt: schema.lessonProgress.completedAt })
        .from(schema.lessonProgress).where(and(eq(schema.lessonProgress.userId, userId), inArray(schema.lessonProgress.lessonId, ids)))
    : []
  const doneSet = new Set(done.filter(d => d.completedAt).map(d => d.lessonId))
  const startedSet = new Set(done.map(d => d.lessonId))
  const count = (id: number, kind: BlockKind) => kinds.find(k => k.lessonId === id && k.kind === kind)?.n ?? 0
  return {
    id: course.id,
    slug: course.slug,
    title: pickLang(course.title, lang) || course.title.uz,
    description: course.description ? pickLang(course.description, lang) || course.description.uz : null,
    coverUrl: course.coverUrl,
    premium: course.premium,
    draft: course.status !== 'published',
    lessons: lessons.map(l => ({
      id: l.id,
      section: l.section,
      title: pickLang(l.title, lang) || l.title.uz,
      durationSec: l.durationSec,
      videos: count(l.id, 'video'),
      files: count(l.id, 'file'),
      exercises: count(l.id, 'exercise'),
      locked: !admin && (l.premium || course.premium),
      draft: l.status !== 'published',
      done: doneSet.has(l.id),
      started: startedSet.has(l.id)
    }))
  }
})
