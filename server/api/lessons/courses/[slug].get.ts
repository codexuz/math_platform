import { and, asc, eq, inArray, isNotNull, sql } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** A course: its lessons in order (grouped by section), each with its blocks as steps, and what is done. */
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

  // Each lesson's blocks, as the steps of the lesson, without their text.
  const blocks = ids.length
    ? await db.select({
        id: schema.lessonBlocks.id,
        lessonId: schema.lessonBlocks.lessonId,
        kind: schema.lessonBlocks.kind,
        title: sql<Localized | null>`${schema.lessonBlocks.data}->'title'`,
        seconds: sql<number | null>`(${schema.lessonBlocks.data}->>'durationSec')::float`,
        markers: sql<number>`coalesce(jsonb_array_length(${schema.lessonBlocks.data}->'markers'), 0)`,
        questionIds: sql<number[] | null>`${schema.lessonBlocks.data}->'questionIds'`,
        mediaName: sql<string | null>`(select m.name from media m where lesson_blocks.kind = 'file' and m.id = (lesson_blocks.data->>'mediaId')::int)`
      }).from(schema.lessonBlocks).where(inArray(schema.lessonBlocks.lessonId, ids)).orderBy(asc(schema.lessonBlocks.position), asc(schema.lessonBlocks.id))
    : []
  const progress = ids.length
    ? await db.select({ lessonId: schema.lessonProgress.lessonId, completedAt: schema.lessonProgress.completedAt, positions: schema.lessonProgress.positions })
        .from(schema.lessonProgress).where(and(eq(schema.lessonProgress.userId, userId), inArray(schema.lessonProgress.lessonId, ids)))
    : []
  // An exercise is done once a finished lesson attempt shares questions with it.
  const tried = ids.length
    ? await db.select({ lessonId: schema.attempts.lessonId, questionIds: schema.attempts.questionIds }).from(schema.attempts)
        .where(and(eq(schema.attempts.userId, userId), inArray(schema.attempts.lessonId, ids), isNotNull(schema.attempts.finishedAt)))
    : []
  const prog = new Map(progress.map(p => [p.lessonId, p]))
  const steps = (lessonId: number) => {
    const p = prog.get(lessonId)
    const lessonDone = !!p?.completedAt
    return blocks.filter(b => b.lessonId === lessonId).map((b) => {
      const at = p?.positions?.[b.id] ?? 0
      let done = lessonDone
      if (!done && b.kind === 'video') done = !!b.seconds && at >= b.seconds * 0.9
      if (!done && b.kind === 'exercise') done = tried.some(a => a.lessonId === lessonId && a.questionIds.some(q => b.questionIds?.includes(q)))
      return {
        id: b.id,
        kind: b.kind,
        title: (b.title ? pickLang(b.title, lang) || b.title.uz : null) ?? (b.kind === 'file' ? b.mediaName : null),
        seconds: b.kind === 'video' ? Math.round(b.seconds ?? 0) : 0,
        count: b.kind === 'video' ? b.markers : b.kind === 'exercise' ? (b.questionIds?.length ?? 0) : 0,
        done,
        started: b.kind === 'video' && at > 0,
        pct: done ? 100 : b.kind === 'video' && b.seconds ? Math.min(99, Math.round(at / b.seconds * 100)) : 0
      }
    })
  }
  const count = (id: number, kind: BlockKind) => blocks.filter(b => b.lessonId === id && b.kind === kind).length
  return {
    id: course.id,
    slug: course.slug,
    title: pickLang(course.title, lang) || course.title.uz,
    description: course.description ? pickLang(course.description, lang) || course.description.uz : null,
    coverUrl: course.coverUrl,
    premium: course.premium,
    draft: course.status !== 'published',
    lessons: lessons.map((l) => {
      const locked = !admin && (l.premium || course.premium)
      return {
        id: l.id,
        section: l.section,
        title: pickLang(l.title, lang) || l.title.uz,
        durationSec: l.durationSec,
        videos: count(l.id, 'video'),
        files: count(l.id, 'file'),
        exercises: count(l.id, 'exercise'),
        locked,
        draft: l.status !== 'published',
        done: !!prog.get(l.id)?.completedAt,
        started: prog.has(l.id),
        // A locked lesson keeps its steps to itself.
        steps: locked ? [] : steps(l.id)
      }
    })
  }
})
