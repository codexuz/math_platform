import { eq } from 'drizzle-orm'

/** Saves what changed in an exercise; what is not sent stays. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { questions, ...body } = await readValid(event, ExerciseBody)
  const { exercise, subject } = await exerciseInCourse(id)
  if (body.game) await assertGame(body.game, subject)
  await useDb().transaction(async (tx) => {
    await tx.update(schema.exercises).set({ ...body, updatedAt: new Date() }).where(eq(schema.exercises.id, id))
    if (questions) await orderQuestions(tx, { lessonId: exercise.lessonId, exerciseId: id }, questions)
  })
  if (body.game?.type === 'sentences') void queueSpeech()
  return keepWhole(exercise.lessonId)
})
