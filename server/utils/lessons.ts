/**
 * Lessons on the server: who may open a lesson, its blocks as students get them (media addresses
 * resolved, text in their language), and the teacher's video for a bank question.
 */
import { and, asc, eq, inArray, sql } from 'drizzle-orm'

export type CourseRow = typeof schema.courses.$inferSelect
export type LessonRow = typeof schema.lessons.$inferSelect
export type BlockRow = typeof schema.lessonBlocks.$inferSelect

const pick = (l: Localized | null | undefined, lang: string) => (l ? pickLang(l, lang) || l.uz : null)

/** Whether the user is an admin (who sees drafts and premium lessons). */
export async function isAdmin(userId: number) {
  const [u] = await useDb().select({ role: schema.users.role }).from(schema.users).where(eq(schema.users.id, userId))
  return u?.role === 'admin'
}

/** Media rows by id, for turning blocks' media ids into addresses. */
async function mediaMap(ids: number[]) {
  if (!ids.length) return new Map<number, typeof schema.media.$inferSelect>()
  const rows = await useDb().select().from(schema.media).where(inArray(schema.media.id, [...new Set(ids)]))
  return new Map(rows.map(r => [r.id, r]))
}

const mediaIdOf = (d: BlockData) => (d.kind === 'video' || d.kind === 'file' ? d.mediaId ?? null : null)

/** The lesson's blocks as students get them. */
export async function studentBlocks(blocks: BlockRow[], lang: string) {
  const media = await mediaMap(blocks.map(b => mediaIdOf(b.data)).filter((n): n is number => n !== null))
  return blocks.map((b) => {
    const d = b.data
    if (d.kind === 'video') {
      const m = d.mediaId ? media.get(d.mediaId) : undefined
      const video: PlayableVideo = {
        source: d.source,
        url: d.source === 'upload' && m ? `/media/${m.key}` : null,
        videoId: d.source !== 'upload' ? d.videoId ?? null : null,
        posterUrl: d.posterUrl ?? null,
        durationSec: d.durationSec ?? m?.durationSec ?? null,
        markers: tidyMarkers(d.markers).map(x => ({ at: x.at, label: x.label, questionId: x.questionId ?? null }))
      }
      return { id: b.id, kind: 'video' as const, title: pick(d.title, lang), video }
    }
    if (d.kind === 'text') return { id: b.id, kind: 'text' as const, body: pick(d.body, lang) ?? '' }
    if (d.kind === 'file') {
      const m = media.get(d.mediaId)
      return { id: b.id, kind: 'file' as const, title: pick(d.title, lang) ?? m?.name ?? '', url: m ? `/media/${m.key}` : null, name: m?.name ?? '', size: m?.size ?? 0, mime: m?.mime ?? '' }
    }
    return { id: b.id, kind: 'exercise' as const, title: pick(d.title, lang), count: d.questionIds.length }
  })
}
export type StudentBlock = Awaited<ReturnType<typeof studentBlocks>>[number]

/**
 * A lesson a student may open: published in a published course (admins also see drafts). Premium
 * lessons and courses come back `locked` for students until paid access exists.
 */
export async function openLesson(userId: number, lessonId: number) {
  const db = useDb()
  const [row] = await db.select({ lesson: schema.lessons, course: schema.courses }).from(schema.lessons)
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId))
    .where(eq(schema.lessons.id, lessonId))
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const admin = await isAdmin(userId)
  const visible = row.lesson.status === 'published' && row.course.status === 'published'
  if (!visible && !admin) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const locked = !admin && (row.lesson.premium || row.course.premium)
  return { ...row, admin, locked }
}

export async function lessonBlocks(lessonId: number) {
  return useDb().select().from(schema.lessonBlocks).where(eq(schema.lessonBlocks.lessonId, lessonId)).orderBy(asc(schema.lessonBlocks.position), asc(schema.lessonBlocks.id))
}

/**
 * The teacher's video moment for a bank question: the first published lesson whose video has a
 * marker naming it. Null when no lesson explains it, or when that lesson is premium.
 */
export async function questionVideo(questionId: number, lang: string): Promise<QuestionVideo | null> {
  const db = useDb()
  const rows = await db.select({ block: schema.lessonBlocks, lessonId: schema.lessons.id, title: schema.lessons.title, premium: sql<boolean>`${schema.lessons.premium} or ${schema.courses.premium}` })
    .from(schema.lessonBlocks)
    .innerJoin(schema.lessons, eq(schema.lessons.id, schema.lessonBlocks.lessonId))
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId))
    .where(and(
      eq(schema.lessonBlocks.kind, 'video'),
      eq(schema.lessons.status, 'published'),
      eq(schema.courses.status, 'published'),
      sql`${schema.lessonBlocks.data}->'markers' @> ${JSON.stringify([{ questionId }])}::jsonb`
    ))
    .orderBy(asc(schema.lessons.id))
    .limit(1)
  const r = rows[0]
  if (!r || r.premium) return null
  const [block] = await studentBlocks([r.block], lang)
  if (block?.kind !== 'video') return null
  const marker = block.video.markers.find(m => m.questionId === questionId)
  return { lessonId: r.lessonId, lesson: pick(r.title, lang) ?? '', at: marker?.at ?? 0, label: marker?.label ?? '', video: block.video } satisfies QuestionVideo
}

/**
 * A video for this type of problem: the teacher's moment for the question itself, else the first
 * video of a published, free lesson on the question's topic (from its start).
 */
export async function problemVideo(q: { id: number, topicId: number }, lang: string): Promise<QuestionVideo | null> {
  const own = await questionVideo(q.id, lang)
  if (own) return own
  const db = useDb()
  const rows = await db.select({ block: schema.lessonBlocks, lessonId: schema.lessons.id, title: schema.lessons.title })
    .from(schema.lessonBlocks)
    .innerJoin(schema.lessons, eq(schema.lessons.id, schema.lessonBlocks.lessonId))
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId))
    .where(and(
      eq(schema.lessonBlocks.kind, 'video'),
      eq(schema.lessons.topicId, q.topicId),
      eq(schema.lessons.status, 'published'),
      eq(schema.courses.status, 'published'),
      eq(schema.lessons.premium, false),
      eq(schema.courses.premium, false)
    ))
    .orderBy(asc(schema.courses.position), asc(schema.lessons.position), asc(schema.lessonBlocks.position))
    .limit(1)
  const r = rows[0]
  if (!r) return null
  const [block] = await studentBlocks([r.block], lang)
  if (block?.kind !== 'video') return null
  const title = pick(r.title, lang) ?? ''
  return { lessonId: r.lessonId, lesson: title, at: 0, label: block.title ?? title, video: block.video } satisfies QuestionVideo
}

/** Keeps a lesson's total video length in step with its blocks. */
export async function syncLessonDuration(lessonId: number) {
  const blocks = await lessonBlocks(lessonId)
  const media = await mediaMap(blocks.map(b => mediaIdOf(b.data)).filter((n): n is number => n !== null))
  const total = Math.round(blocks.reduce((n, b) => {
    if (b.data.kind !== 'video') return n
    return n + (b.data.durationSec ?? (b.data.mediaId ? media.get(b.data.mediaId)?.durationSec ?? 0 : 0))
  }, 0))
  await useDb().update(schema.lessons).set({ durationSec: total, updatedAt: new Date() }).where(eq(schema.lessons.id, lessonId))
  return total
}
