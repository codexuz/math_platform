import { and, eq, gt, sql } from 'drizzle-orm'

/** Copies an exercise right after itself, with questions of its own. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { exercise } = await exerciseInCourse(id)
  const { id: _, createdAt: __, updatedAt: ___, ...own } = exercise
  const made = await useDb().transaction(async (tx) => {
    const topicId = await courseTopic(exercise.courseId, tx)
    await tx.update(schema.exercises).set({ position: sql`${schema.exercises.position} + 1` }).where(and(eq(schema.exercises.lessonId, exercise.lessonId), gt(schema.exercises.position, exercise.position)))
    const [row] = await tx.insert(schema.exercises).values({ ...own, position: exercise.position + 1, questionIds: await cloneQuestions(exercise.questionIds, topicId, tx) }).returning({ id: schema.exercises.id })
    return row!
  })
  await keepWhole(exercise.lessonId)
  return made
})
