import { and, eq, gt, sql } from 'drizzle-orm'

/** Copies a step as a draft right after it, with questions of its own, so changing the copy leaves the original alone. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  return useDb().transaction(async (tx) => {
    const [from] = await tx.select().from(schema.lessons).where(eq(schema.lessons.id, id))
    if (!from) throw createError({ statusCode: 404, statusMessage: 'Not found' })
    const topicId = await courseTopic(from.courseId, tx)
    await tx.update(schema.lessons).set({ position: sql`${schema.lessons.position} + 1` }).where(and(eq(schema.lessons.unitId, from.unitId), gt(schema.lessons.position, from.position)))
    const { id: _, createdAt: __, updatedAt: ___, ...fields } = from
    const title = Object.fromEntries(Object.entries(from.title).map(([k, v]) => [k, `${v} (2)`.slice(-160)])) as Localized
    const [row] = await tx.insert(schema.lessons).values({ ...fields, testQuestionIds: await cloneQuestions(from.testQuestionIds, topicId, tx), title, status: 'draft', position: from.position + 1 }).returning({ id: schema.lessons.id })
    const blocks = await tx.select({ position: schema.lessonBlocks.position, kind: schema.lessonBlocks.kind, data: schema.lessonBlocks.data }).from(schema.lessonBlocks).where(eq(schema.lessonBlocks.lessonId, id))
    if (blocks.length) await tx.insert(schema.lessonBlocks).values(blocks.map(b => ({ ...b, lessonId: row!.id })))
    for (const x of await tx.select().from(schema.exercises).where(eq(schema.exercises.lessonId, id))) {
      const { id: _, createdAt: __, updatedAt: ___, ...own } = x
      await tx.insert(schema.exercises).values({ ...own, lessonId: row!.id, questionIds: await cloneQuestions(x.questionIds, topicId, tx) })
    }
    return row
  })
})
