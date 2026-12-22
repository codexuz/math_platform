import { and, eq, inArray, notInArray } from 'drizzle-orm'

/** Saves a topic's fields (its exercises and test among them) and, when sent, its video lesson blocks in order. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { blocks, ...fields } = await readValid(event, LessonBody)
  const db = useDb()
  if (fields.unitId) {
    const [same] = await db.select({ id: schema.units.id }).from(schema.units)
      .innerJoin(schema.lessons, eq(schema.lessons.courseId, schema.units.courseId)).where(and(eq(schema.units.id, fields.unitId), eq(schema.lessons.id, id)))
    if (!same) throw createError({ statusCode: 400, statusMessage: 'That unit is not in this course.' })
  }
  if (fields.game) {
    const [level] = await db.select({ kind: schema.lessons.kind, subject: schema.courses.subject }).from(schema.lessons)
      .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId)).where(eq(schema.lessons.id, id))
    if (level?.kind !== 'game') throw createError({ statusCode: 400, statusMessage: 'Only a game level has a game.' })
    await assertGame(fields.game, level.subject)
  }
  // Exercises and test questions must be bank questions.
  const asked = [...(fields.questionIds ?? []), ...(fields.testQuestionIds ?? [])]
  if (asked.length) {
    const found = new Set((await db.select({ id: schema.questions.id }).from(schema.questions).where(inArray(schema.questions.id, asked))).map(r => r.id))
    const missing = asked.find(q => !found.has(q))
    if (missing) throw createError({ statusCode: 400, statusMessage: `Question #${missing} does not exist.` })
  }
  // Uploads must exist and be of the right kind.
  const wanted = (blocks ?? []).flatMap(b => (b.data.kind === 'video' && b.data.source === 'upload' && b.data.mediaId) ? [{ id: b.data.mediaId, kind: 'video' }] : b.data.kind === 'file' ? [{ id: b.data.mediaId, kind: 'file' }] : [])
  if (wanted.length) {
    const found = await db.select({ id: schema.media.id, kind: schema.media.kind }).from(schema.media).where(inArray(schema.media.id, wanted.map(w => w.id)))
    const bad = wanted.find(w => found.find(f => f.id === w.id)?.kind !== w.kind)
    if (bad) throw createError({ statusCode: 400, statusMessage: `Upload #${bad.id} is missing or is not a ${bad.kind}.` })
  }
  await db.transaction(async (tx) => {
    const [row] = await tx.update(schema.lessons).set({ ...fields, updatedAt: new Date() }).where(eq(schema.lessons.id, id)).returning({ id: schema.lessons.id })
    if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
    if (!blocks) return
    const keep = blocks.flatMap(b => (b.id ? [b.id] : []))
    await tx.delete(schema.lessonBlocks).where(and(eq(schema.lessonBlocks.lessonId, id), keep.length ? notInArray(schema.lessonBlocks.id, keep) : undefined))
    for (const [position, b] of blocks.entries()) {
      const data = (b.data.kind === 'video' ? { ...b.data, markers: tidyMarkers(b.data.markers) } : b.data) as BlockData
      if (b.id) {
        const [updated] = await tx.update(schema.lessonBlocks).set({ position, kind: data.kind, data })
          .where(and(eq(schema.lessonBlocks.id, b.id), eq(schema.lessonBlocks.lessonId, id))).returning({ id: schema.lessonBlocks.id })
        if (updated) continue
      }
      await tx.insert(schema.lessonBlocks).values({ lessonId: id, position, kind: data.kind, data })
    }
  })
  return { ok: true, durationSec: await syncLessonDuration(id) }
})
