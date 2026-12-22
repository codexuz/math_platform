import { and, asc, eq, inArray, notInArray } from 'drizzle-orm'

/**
 * Saves a step: its fields, the order of a test's questions and, when sent, what a lesson holds:
 * its blocks and exercises in one order (the blocks' ids come back in the same order). What is not
 * sent stays. A step with nothing left in it goes back to a draft.
 */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { items, questions, ...fields } = await readValid(event, LessonBody)
  const db = useDb()
  const [step] = await db.select({ kind: schema.lessons.kind, unitId: schema.lessons.unitId, subject: schema.courses.subject }).from(schema.lessons)
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId)).where(eq(schema.lessons.id, id))
  if (!step) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  if (fields.unitId) {
    const [same] = await db.select({ id: schema.units.id }).from(schema.units)
      .innerJoin(schema.lessons, eq(schema.lessons.courseId, schema.units.courseId)).where(and(eq(schema.units.id, fields.unitId), eq(schema.lessons.id, id)))
    if (!same) throw createError({ statusCode: 400, statusMessage: 'That unit is not in this course.' })
  }
  if (fields.opensAt && fields.dueAt && fields.dueAt <= fields.opensAt) throw createError({ statusCode: 400, statusMessage: 'It must open before it is due.' })
  const blocks = items?.flatMap(x => (x.kind === 'block' ? [x] : []))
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
  const ids = await db.transaction(async (tx) => {
    await tx.update(schema.lessons).set({ ...fields, updatedAt: new Date() }).where(eq(schema.lessons.id, id))
    if (questions) await orderQuestions(tx, { lessonId: id, exerciseId: null }, questions)
    const ids: number[] = []
    const keep = (blocks ?? []).flatMap(b => (b.id ? [b.id] : []))
    if (blocks) await tx.delete(schema.lessonBlocks).where(and(eq(schema.lessonBlocks.lessonId, id), keep.length ? notInArray(schema.lessonBlocks.id, keep) : undefined))
    // Exercises the page did not know of (added meanwhile) stay, after the rest.
    const known = new Set((items ?? []).flatMap(x => (x.kind === 'exercise' ? [x.id] : [])))
    const rest = items ? (await tx.select({ id: schema.exercises.id }).from(schema.exercises).where(eq(schema.exercises.lessonId, id)).orderBy(asc(schema.exercises.position), asc(schema.exercises.id))).filter(x => !known.has(x.id)) : []
    for (const [position, b] of [...items ?? [], ...rest.map(x => ({ kind: 'exercise' as const, id: x.id }))].entries()) {
      if (b.kind === 'exercise') {
        await tx.update(schema.exercises).set({ position }).where(and(eq(schema.exercises.id, b.id), eq(schema.exercises.lessonId, id)))
        continue
      }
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
    return ids
  })
  return { blockIds: blocks ? ids : undefined, ...await keepWhole(id), durationSec: await syncLessonDuration(id) }
})
