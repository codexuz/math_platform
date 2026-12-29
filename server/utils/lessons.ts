/**
 * Topics (lessons) on the server: who may open one, its video lessons as students get them (media
 * addresses resolved, text in their language), a question's video moment (for the AI tutor), and
 * students' tries at a topic's exercises and test.
 */
import { and, asc, eq, inArray, isNull, sql } from 'drizzle-orm'

export type CourseRow = typeof schema.courses.$inferSelect
export type LessonRow = typeof schema.lessons.$inferSelect
export type BlockRow = typeof schema.lessonBlocks.$inferSelect

/** Steps in the order of the path: by unit, then inside it (join `units`). */
export const pathOrder = [asc(schema.units.position), asc(schema.units.id), asc(schema.lessons.position), asc(schema.lessons.id)]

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

/** A word as a lesson and the word list show it; null when it has no form in the language taught. */
export function wordCard(w: Word, ctx: WordContext): WordCard | null {
  const card = ctx.lang ? meetRound([w], ctx).cards[0] : undefined
  if (!card?.label || !ctx.lang) return null
  const example = w.example?.[ctx.lang] || null
  return {
    key: w.key, emoji: w.emoji, image: w.image ?? null, text: card.label, sub: card.sub ?? null, meaning: card.meaning, part: w.part ?? null,
    example, exampleMeaning: (example && ctx.own !== ctx.lang && w.example?.[ctx.own]) || null, related: w.notes[ctx.lang]?.related ?? null, hint: card.hint ?? null, say: card.say
  }
}

/** The words a lesson teaches: of its word blocks, then of its word practice, each once. */
export const wordKeys = (blocks: Pick<BlockRow, 'data'>[], games: (Activity | null)[]) => [...new Set([
  ...blocks.flatMap(b => (b.data.kind === 'words' ? b.data.words : [])),
  ...games.flatMap(g => (g?.type === 'words' ? g.words : []))
])]

/** The lesson's blocks as students get them. */
export async function studentBlocks(blocks: Pick<BlockRow, 'id' | 'data'>[], lang: string, subject?: CourseSubject): Promise<LessonBlockView[]> {
  const media = await mediaMap(blocks.map(b => mediaIdOf(b.data)).filter((n): n is number => n !== null))
  const ctx = await wordContext(subject && blocks.some(b => b.data.kind === 'words') ? subject : '', lang as 'uz')
  const words = new Map(ctx.pool.map(w => [w.key, w]))
  const shown = blocks.map((b): LessonBlockView => {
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
    if (d.kind === 'image') return { id: b.id, kind: 'image' as const, url: d.url, caption: pick(d.caption, lang) }
    if (d.kind === 'audio') return { id: b.id, kind: 'audio' as const, url: d.url, title: pick(d.title, lang), transcript: d.transcript || null }
    if (d.kind === 'words') {
      return { id: b.id, kind: 'words' as const, words: d.words.flatMap(key => words.get(key) ?? []).flatMap(w => wordCard(w, ctx) ?? []) }
    }
    if (d.kind === 'embed') return { id: b.id, kind: 'embed' as const, url: d.url, title: pick(d.title, lang) }
    throw new Error('Unknown block kind')
  })
  await withSpeech(shown.flatMap(b => (b.kind === 'words' ? b.words.map(w => w.say) : [])))
  return shown
}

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

/** The user's latest try at the problems of each review (`lesson`) or at each test, open or finished. Tries at a lesson's exercises are counted in server/utils/exercises.ts. */
export async function lessonTries(userId: number, lessonIds: number[], mode: 'lesson' | 'test' = 'lesson'): Promise<Map<number, LessonTry>> {
  if (!lessonIds.length) return new Map()
  const rows = await useDb().select({ id: schema.attempts.id, lessonId: schema.attempts.lessonId, finishedAt: schema.attempts.finishedAt, answered: sql<number>`(select count(*)::int from answers a where a.attempt_id = ${schema.attempts.id})`, correct: schema.attempts.correct, score: schema.attempts.score, total: sql<number>`coalesce(array_length(${schema.attempts.questionIds}, 1), 0)` })
    .from(schema.attempts)
    .where(and(eq(schema.attempts.userId, userId), eq(schema.attempts.mode, mode), isNull(schema.attempts.exerciseId), inArray(schema.attempts.lessonId, lessonIds)))
    .orderBy(asc(schema.attempts.startedAt))
  const out = new Map<number, LessonTry>()
  // Later rows win; a finished try is kept over a newer one that is still open only for "done".
  for (const r of rows) out.set(r.lessonId!, { id: r.id, finished: !!r.finishedAt, answered: r.answered, correct: r.correct, total: r.total, percent: r.score?.scaled ?? null })
  return out
}

/** Reviews whose problems the user has finished at least once. */
export async function lessonsSolved(userId: number, lessonIds: number[]): Promise<Set<number>> {
  if (!lessonIds.length) return new Set()
  const rows = await useDb().selectDistinct({ lessonId: schema.attempts.lessonId }).from(schema.attempts)
    .where(and(eq(schema.attempts.userId, userId), eq(schema.attempts.mode, 'lesson'), isNull(schema.attempts.exerciseId), inArray(schema.attempts.lessonId, lessonIds), sql`${schema.attempts.finishedAt} is not null`))
  return new Set(rows.map(r => r.lessonId!))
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
