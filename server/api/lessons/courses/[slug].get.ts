import { and, asc, eq, inArray, ne, sql } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/**
 * A course: its lessons in order (grouped by unit on the page), each with its problems (Mashqlar) and its videos (Video
 * darslar), its tests (Testlar), and the student's tries at them.
 */
export default defineEventHandler(async (event): Promise<CourseView> => {
  const { id: userId } = await requireUser(event)
  const { lang } = queryValid(event, Query)
  const slug = getRouterParam(event, 'slug') ?? ''
  const db = useDb()
  const [course] = await db.select().from(schema.courses).where(eq(schema.courses.slug, slug))
  const admin = await isAdmin(userId)
  if (!course || (course.status !== 'published' && !admin)) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  // Games and reviews are played on the path; this page lists what a teacher made.
  const rows = await db.select({ lesson: schema.lessons, unit: schema.units }).from(schema.lessons)
    .innerJoin(schema.units, eq(schema.units.id, schema.lessons.unitId))
    .where(and(eq(schema.lessons.courseId, course.id), ne(schema.lessons.kind, 'review'), admin ? undefined : eq(schema.lessons.status, 'published')))
    .orderBy(...pathOrder)
  const lessons = rows.map(r => r.lesson)
  // One unit needs no heading.
  const chapters = new Set(rows.map(r => r.unit.id)).size > 1 ? new Map(rows.map(r => [r.lesson.id, pickLang(r.unit.title, lang) || r.unit.title.uz])) : null
  const ids = lessons.map(l => l.id)
  const exercises = Map.groupBy((await exercisesOf(ids)).filter(x => x.form !== 'game'), x => x.lessonId)
  const at = await standings(userId, [...exercises.values()].flat())

  // Each topic's videos: title, length, a still, and how far the student got.
  const videos = ids.length
    ? await db.select({
        id: schema.lessonBlocks.id,
        lessonId: schema.lessonBlocks.lessonId,
        title: sql<Localized | null>`${schema.lessonBlocks.data}->'title'`,
        seconds: sql<number | null>`(${schema.lessonBlocks.data}->>'durationSec')::float`,
        poster: sql<string | null>`${schema.lessonBlocks.data}->>'posterUrl'`
      }).from(schema.lessonBlocks)
        .where(and(inArray(schema.lessonBlocks.lessonId, ids), eq(schema.lessonBlocks.kind, 'video')))
        .orderBy(asc(schema.lessonBlocks.position), asc(schema.lessonBlocks.id))
    : []
  const progress = ids.length
    ? await db.select({ lessonId: schema.lessonProgress.lessonId, positions: schema.lessonProgress.positions })
        .from(schema.lessonProgress).where(and(eq(schema.lessonProgress.userId, userId), inArray(schema.lessonProgress.lessonId, ids)))
    : []
  const prog = new Map(progress.map(p => [p.lessonId, p]))
  const tries = await lessonTries(userId, ids)
  const tests = await lessonTries(userId, ids, 'test')

  const topics = lessons.map((l): CourseTopic => {
    const locked = !admin && (l.premium || course.premium)
    const own = videos.filter(v => v.lessonId === l.id)
    const p = prog.get(l.id)
    const total = own.reduce((n, v) => n + (v.seconds ?? 0), 0)
    return {
      id: l.id,
      title: pickLang(l.title, lang) || l.title.uz,
      section: chapters?.get(l.id) ?? null,
      problems: new Set(exercises.get(l.id)?.flatMap(x => x.questionIds)).size,
      // A locked topic keeps the student's tries to itself as well.
      try: locked ? null : tries.get(l.id) ?? null,
      // Only the exercises count: a topic is done once they are finished; watching never marks it.
      done: !!exercises.get(l.id)?.every(x => at.get(x.id)?.passed),
      videos: own.length,
      seconds: Math.round(total || l.durationSec),
      clips: own.map(v => ({
        blockId: v.id,
        title: v.title ? pickLang(v.title, lang) || v.title.uz || null : null,
        seconds: Math.round(v.seconds ?? 0),
        posterUrl: v.poster,
        watched: v.seconds ? Math.min(100, Math.round((p?.positions?.[v.id] ?? 0) / v.seconds * 100)) : 0
      })),
      kind: l.kind === 'test' ? 'test' as const : 'lesson' as const,
      test: { questions: l.testQuestionIds.length, minutes: l.testMinutes, last: locked ? null : tests.get(l.id) ?? null },
      locked,
      premium: l.premium || course.premium,
      draft: l.status !== 'published'
    }
  })

  return {
    id: course.id,
    slug: course.slug,
    title: pickLang(course.title, lang) || course.title.uz,
    description: course.description ? pickLang(course.description, lang) || course.description.uz : null,
    coverUrl: course.coverUrl,
    premium: course.premium,
    draft: course.status !== 'published',
    topics
  }
})
