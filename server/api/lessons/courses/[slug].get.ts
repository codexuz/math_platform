import { and, asc, eq, inArray, sql } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/**
 * A course as Ziyoly's O'rganish page: its lessons as topics (grouped into chapters by section),
 * each with its problems, its video lesson and its diagnostic test, and the course's own test.
 */
export default defineEventHandler(async (event): Promise<CourseView> => {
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

  // Each lesson's videos: how many, how long, a still, and how far the student got.
  const videos = ids.length
    ? await db.select({
        id: schema.lessonBlocks.id,
        lessonId: schema.lessonBlocks.lessonId,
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
  const solved = await lessonsSolved(userId, ids)
  // Diagnostika: the course's test and each topic's, with the student's latest go at each.
  const diag = await diagnostics(userId, [course.diagnosticTestId, ...lessons.map(l => l.diagnosticTestId)].filter((n): n is number => !!n), admin)

  const topics = lessons.map((l): CourseTopic => {
    const locked = !admin && (l.premium || course.premium)
    const own = videos.filter(v => v.lessonId === l.id)
    const p = prog.get(l.id)
    const total = own.reduce((n, v) => n + (v.seconds ?? 0), 0)
    const seen = own.reduce((n, v) => n + Math.min(v.seconds ?? 0, p?.positions?.[v.id] ?? 0), 0)
    return {
      id: l.id,
      section: l.section,
      title: pickLang(l.title, lang) || l.title.uz,
      problems: l.questionIds.length,
      videos: own.length,
      seconds: Math.round(total || l.durationSec),
      posterUrl: own.find(v => v.poster)?.poster ?? null,
      watched: total ? Math.min(100, Math.round(seen / total * 100)) : 0,
      locked,
      draft: l.status !== 'published',
      // Only the problems count: a topic is done once its problems are finished; watching never marks it.
      done: l.questionIds.length > 0 && solved.has(l.id),
      // A locked topic keeps the student's tries to itself as well.
      try: locked ? null : tries.get(l.id) ?? null,
      diagnostic: locked || !l.diagnosticTestId ? null : diag.get(l.diagnosticTestId) ?? null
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
    topics,
    diagnostic: course.diagnosticTestId ? diag.get(course.diagnosticTestId) ?? null : null
  }
})
