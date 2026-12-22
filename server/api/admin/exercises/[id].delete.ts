import { eq } from 'drizzle-orm'

/** Takes an exercise out of its lesson, with learners' results in it. Its questions stay in the bank. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { exercise } = await exerciseInCourse(id)
  await useDb().delete(schema.exercises).where(eq(schema.exercises.id, id))
  return keepWhole(exercise.lessonId)
})
