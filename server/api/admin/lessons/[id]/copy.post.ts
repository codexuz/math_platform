import { and, eq, gt, sql } from 'drizzle-orm'

/** Copies a step as a draft right after it, with questions of its own, so changing the copy leaves the original alone. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  return useDb().transaction(async (tx) => {
    const [from] = await tx.select().from(schema.lessons).where(eq(schema.lessons.id, id))
    if (!from) throw createError({ statusCode: 404, statusMessage: 'Not found' })
    await tx.update(schema.lessons).set({ position: sql`${schema.lessons.position} + 1` }).where(and(eq(schema.lessons.unitId, from.unitId), gt(schema.lessons.position, from.position)))
    const { id: _, createdAt: __, updatedAt: ___, ...fields } = from
    const title = Object.fromEntries(Object.entries(from.title).map(([k, v]) => [k, `${v} (2)`.slice(-160)])) as Localized
    const [row] = await tx.insert(schema.lessons).values({ ...fields, title, status: 'draft', position: from.position + 1 }).returning({ id: schema.lessons.id })
    const lessonId = row!.id
    const copies = await copyQuestions(tx, { lessonId: id, exerciseId: null }, { lessonId, exerciseId: null })
    for (const x of await tx.select().from(schema.exercises).where(eq(schema.exercises.lessonId, id))) {
      const { id: _, createdAt: __, updatedAt: ___, ...own } = x
      const [made] = await tx.insert(schema.exercises).values({ ...own, lessonId }).returning({ id: schema.exercises.id })
      for (const [a, b] of await copyQuestions(tx, { lessonId: id, exerciseId: x.id }, { lessonId, exerciseId: made!.id })) copies.set(a, b)
    }
    const blocks = await tx.select({ position: schema.lessonBlocks.position, kind: schema.lessonBlocks.kind, data: schema.lessonBlocks.data }).from(schema.lessonBlocks).where(eq(schema.lessonBlocks.lessonId, id))
    // A video's markers name the copy's own questions.
    const own = (d: BlockData): BlockData => (d.kind === 'video' ? { ...d, markers: d.markers.map(m => ({ ...m, questionId: m.questionId ? copies.get(m.questionId) ?? m.questionId : m.questionId })) } : d)
    if (blocks.length) await tx.insert(schema.lessonBlocks).values(blocks.map(b => ({ ...b, data: own(b.data), lessonId })))
    return row
  })
})
