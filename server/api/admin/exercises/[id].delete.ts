import { eq } from 'drizzle-orm'

/** Deletes an exercise with its questions and learners' results in it. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { exercise } = await exerciseInCourse(id)
  await useDb().delete(schema.exercises).where(eq(schema.exercises.id, id))
  return keepWhole(exercise.lessonId)
})
