import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ questions: z.array(QuestionBody).min(1).max(20), /** The exercise they go to; without one, a lesson gets a new exercise for them. */ exerciseId: z.number().int().positive().optional() })

/** Adds questions at the end of an exercise or a test: one a teacher wrote, or the picked ones of AI. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { questions, exerciseId } = await readValid(event, Body)
  questions.forEach(assertQuestion)
  const ids = await useDb().transaction(async (tx) => {
    // The lock keeps two adds at once from taking the same place.
    const [step] = await tx.select().from(schema.lessons).where(eq(schema.lessons.id, id)).for('update')
    if (!step) throw createError({ statusCode: 404, statusMessage: 'Not found' })
    if (step.kind === 'review') throw createError({ statusCode: 400, statusMessage: 'A review repeats the lessons of its unit; it has no questions of its own.' })
    const target = async () => {
      if (step.kind === 'test') return null
      if (exerciseId) {
        const [x] = await tx.select({ id: schema.exercises.id, form: schema.exercises.form }).from(schema.exercises).where(and(eq(schema.exercises.id, exerciseId), eq(schema.exercises.lessonId, id)))
        if (!x) throw createError({ statusCode: 404, statusMessage: 'Not found' })
        if (x.form === 'game') throw createError({ statusCode: 400, statusMessage: 'Practice has no questions.' })
        return x.id
      }
      const [x] = await tx.insert(schema.exercises).values({ courseId: step.courseId, lessonId: id, position: await endOf(tx, id), form: 'quiz', settings: DEFAULT_SETTINGS }).returning({ id: schema.exercises.id })
      return x!.id
    }
    return addQuestions(tx, { lessonId: id, exerciseId: await target() }, questions, user.id)
  })
  return { ids, ...await keepWhole(id) }
})
