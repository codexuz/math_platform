import { and, eq, sql } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ questions: z.array(QuestionBody.pick({ type: true, content: true, answer: true, difficulty: true })).min(1).max(20), /** The exercise they go to; without one, a lesson gets a new exercise for them. */ exerciseId: z.number().int().positive().optional() })

/** Adds the picked AI questions at the end of an exercise or a test. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { questions, exerciseId } = await readValid(event, Body)
  questions.forEach(q => assertQuestion({ ...q, topicId: 1, exams: [], status: 'draft' }))
  const [step] = await useDb().select().from(schema.lessons).where(eq(schema.lessons.id, id))
  if (!step) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const topicId = await courseTopic(step.courseId)
  await useDb().transaction(async (tx) => {
    const add = async (have: number[]) => {
      const room = LESSON_PROBLEMS_MAX - have.length
      if (room < questions.length) throw createError({ statusCode: 400, statusMessage: `There is room for ${Math.max(0, room)} more.` })
      const rows = await tx.insert(schema.questions).values(questions.map(q => ({ ...q, topicId, exams: [], source: 'AI', status: 'draft' as const, createdBy: user.id }))).returning({ id: schema.questions.id })
      return [...have, ...rows.map(a => a.id)]
    }
    if (step.kind === 'test') {
      const [now] = await tx.select({ ids: schema.lessons.testQuestionIds }).from(schema.lessons).where(eq(schema.lessons.id, id)).for('update')
      return tx.update(schema.lessons).set({ testQuestionIds: await add(now?.ids ?? []), updatedAt: new Date() }).where(eq(schema.lessons.id, id))
    }
    if (!exerciseId) {
      const [{ next } = { next: 0 }] = await tx.select({ next: sql<number>`coalesce(max(${schema.exercises.position}) + 1, 0)::int` }).from(schema.exercises).where(eq(schema.exercises.lessonId, id))
      return tx.insert(schema.exercises).values({ courseId: step.courseId, lessonId: id, position: next, form: 'quiz', questionIds: await add([]), settings: DEFAULT_SETTINGS })
    }
    const [now] = await tx.select({ ids: schema.exercises.questionIds }).from(schema.exercises).where(and(eq(schema.exercises.id, exerciseId), eq(schema.exercises.lessonId, id))).for('update')
    if (!now) throw createError({ statusCode: 404, statusMessage: 'Not found' })
    return tx.update(schema.exercises).set({ questionIds: await add(now.ids), updatedAt: new Date() }).where(eq(schema.exercises.id, exerciseId))
  })
  await keepWhole(id)
  return { added: questions.length }
})
