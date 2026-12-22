import { and, eq, inArray, notInArray } from 'drizzle-orm'

/**
 * Saves a step: its fields, a lesson's games and problems or a test's questions and, when sent, its
 * lecture blocks in order (their ids come back in the same order). What is not sent stays. A step with something missing in it goes back to a draft.
 */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { blocks, activities, ...sent } = await readValid(event, LessonBody)
  const db = useDb()
  const [step] = await db.select({ kind: schema.lessons.kind, unitId: schema.lessons.unitId, subject: schema.courses.subject }).from(schema.lessons)
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId)).where(eq(schema.lessons.id, id))
  if (!step) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const fields = { ...sent, ...(activities && step.kind === 'lesson' ? { game: specOf(activities) } : {}) }
  if (fields.unitId) {
    const [same] = await db.select({ id: schema.units.id }).from(schema.units)
      .innerJoin(schema.lessons, eq(schema.lessons.courseId, schema.units.courseId)).where(and(eq(schema.units.id, fields.unitId), eq(schema.lessons.id, id)))
    if (!same) throw createError({ statusCode: 400, statusMessage: 'That unit is not in this course.' })
  }
  if (fields.game) await assertGame(fields.game, step.subject)
  // Exercises and test questions must be bank questions.
  const asked = [...(fields.questionIds ?? []), ...(fields.testQuestionIds ?? [])]
  if (asked.length) {
    const found = new Set((await db.select({ id: schema.questions.id }).from(schema.questions).where(inArray(schema.questions.id, asked))).map(r => r.id))
    const missing = asked.find(q => !found.has(q))
    if (missing) throw createError({ statusCode: 400, statusMessage: `Question #${missing} does not exist.` })
  }
  // A block sent without its content only keeps or changes its place.
  const changed = (blocks ?? []).flatMap(b => (b.data ? [{ data: b.data }] : []))
  // Uploads must exist and be of the right kind.
  const wanted = changed.flatMap(b => (b.data.kind === 'video' && b.data.source === 'upload' && b.data.mediaId) ? [{ id: b.data.mediaId, kind: 'video' }] : b.data.kind === 'file' ? [{ id: b.data.mediaId, kind: 'file' }] : [])
  if (wanted.length) {
    const found = await db.select({ id: schema.media.id, kind: schema.media.kind }).from(schema.media).where(inArray(schema.media.id, wanted.map(w => w.id)))
    const bad = wanted.find(w => found.find(f => f.id === w.id)?.kind !== w.kind)
    if (bad) throw createError({ statusCode: 400, statusMessage: `Upload #${bad.id} is missing or is not a ${bad.kind}.` })
  }
  // A words block names words of the shared list, in the language the course teaches.
  const named = changed.flatMap(b => (b.data.kind === 'words' ? b.data.words : []))
  if (named.length) await assertGame({ type: 'words', words: named, games: [] }, step.subject)
  const unit = await builderSteps({ unitId: fields.unitId ?? step.unitId })
  const saved = await db.transaction(async (tx) => {
    const [row] = await tx.update(schema.lessons).set({ ...fields, updatedAt: new Date() }).where(eq(schema.lessons.id, id)).returning()
    const ids: number[] = []
    const keep = (blocks ?? []).flatMap(b => (b.id ? [b.id] : []))
    if (blocks) await tx.delete(schema.lessonBlocks).where(and(eq(schema.lessonBlocks.lessonId, id), keep.length ? notInArray(schema.lessonBlocks.id, keep) : undefined))
    for (const [position, b] of (blocks ?? []).entries()) {
      const data = b.data && (b.data.kind === 'video' ? { ...b.data, markers: tidyMarkers(b.data.markers) } : b.data) as BlockData
      if (b.id) {
        const [updated] = await tx.update(schema.lessonBlocks).set({ position, ...(data ? { kind: data.kind, data } : {}) })
          .where(and(eq(schema.lessonBlocks.id, b.id), eq(schema.lessonBlocks.lessonId, id))).returning({ id: schema.lessonBlocks.id })
        if (updated) {
          ids.push(updated.id)
          continue
        }
      }
      if (!data) continue
      const [added] = await tx.insert(schema.lessonBlocks).values({ lessonId: id, position, kind: data.kind, data }).returning({ id: schema.lessonBlocks.id })
      ids.push(added!.id)
    }
    // Published only while nothing is missing; its draft questions go live with it.
    const kinds = (await tx.select({ kind: schema.lessonBlocks.kind }).from(schema.lessonBlocks).where(eq(schema.lessonBlocks.lessonId, id))).map(b => b.kind)
    const videos = kinds.filter(k => k === 'video').length
    const self = { kind: step.kind, videos, notes: kinds.length - videos, activities: activitiesOf(row!.game).length, problems: row!.questionIds.length, tests: row!.testQuestionIds.length }
    const gap = stepGap(self, unit)
    if (row!.status === 'published' && gap) await tx.update(schema.lessons).set({ status: 'draft' }).where(eq(schema.lessons.id, id))
    const questions = [...row!.questionIds, ...row!.testQuestionIds]
    if (row!.status === 'published' && !gap && questions.length) await tx.update(schema.questions).set({ status: 'published' }).where(inArray(schema.questions.id, questions))
    return { blockIds: blocks ? ids : undefined, status: gap ? 'draft' as const : row!.status, gap }
  })
  if (activities?.some(a => a.type === 'sentences')) void queueSpeech()
  return { ...saved, durationSec: await syncLessonDuration(id) }
})
