import { and, eq, gt, sql } from 'drizzle-orm'

/** Copies an exercise right after itself, with questions of its own. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { exercise } = await exerciseInCourse(id)
  const { id: _, createdAt: __, updatedAt: ___, questionIds: ____, ...own } = exercise
  const made = await useDb().transaction(async (tx) => {
    const { lessonId, position } = exercise
    // Blocks and exercises after it make room: they share one order.
    await tx.update(schema.exercises).set({ position: sql`${schema.exercises.position} + 1` }).where(and(eq(schema.exercises.lessonId, lessonId), gt(schema.exercises.position, position)))
    await tx.update(schema.lessonBlocks).set({ position: sql`${schema.lessonBlocks.position} + 1` }).where(and(eq(schema.lessonBlocks.lessonId, lessonId), gt(schema.lessonBlocks.position, position)))
    const [row] = await tx.insert(schema.exercises).values({ ...own, position: position + 1 }).returning({ id: schema.exercises.id })
    await copyQuestions(tx, { lessonId, exerciseId: id }, { lessonId, exerciseId: row!.id })
    return row!
  })
  await keepWhole(exercise.lessonId)
  return made
})
