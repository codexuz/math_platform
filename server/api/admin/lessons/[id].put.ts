import { and, eq, inArray, notInArray } from 'drizzle-orm'

/** Saves a lesson's fields (its problems among them) and, when sent, its blocks in order. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { blocks, ...fields } = await readValid(event, LessonBody)
  const db = useDb()
  // Problems must be bank questions.
  if (fields.questionIds?.length) {
    const found = new Set((await db.select({ id: schema.questions.id }).from(schema.questions).where(inArray(schema.questions.id, fields.questionIds))).map(r => r.id))
    const missing = fields.questionIds.find(q => !found.has(q))
    if (missing) throw createError({ statusCode: 400, statusMessage: `Question #${missing} does not exist.` })
  }
  if (fields.diagnosticTestId) {
    const [test] = await db.select({ id: schema.tests.id }).from(schema.tests).where(eq(schema.tests.id, fields.diagnosticTestId))
    if (!test) throw createError({ statusCode: 400, statusMessage: `Test #${fields.diagnosticTestId} does not exist.` })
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
