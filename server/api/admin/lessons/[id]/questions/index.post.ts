import { eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ questions: z.array(QuestionBody.pick({ type: true, content: true, answer: true, difficulty: true })).min(1).max(20) })

/** Adds the picked AI questions at the end of a lesson or a test. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { questions } = await readValid(event, Body)
  questions.forEach(q => assertQuestion({ ...q, topicId: 1, exams: [], status: 'draft' }))
  const [step] = await useDb().select().from(schema.lessons).where(eq(schema.lessons.id, id))
  if (!step) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const topicId = await courseTopic(step.courseId)
  return useDb().transaction(async (tx) => {
    const [now] = await tx.select().from(schema.lessons).where(eq(schema.lessons.id, id)).for('update')
    const slot = step.kind === 'test' ? 'testQuestionIds' as const : 'questionIds' as const
    const room = LESSON_PROBLEMS_MAX - (now?.[slot].length ?? 0)
    if (!now || room < questions.length) throw createError({ statusCode: 400, statusMessage: `There is room for ${Math.max(0, room)} more.` })
    const added = await tx.insert(schema.questions).values(questions.map(q => ({ ...q, topicId, exams: [], source: 'AI', status: now.status, createdBy: user.id }))).returning({ id: schema.questions.id })
    await tx.update(schema.lessons).set({ [slot]: [...now[slot], ...added.map(a => a.id)], updatedAt: new Date() }).where(eq(schema.lessons.id, id))
    return { added: added.length }
  })
})
