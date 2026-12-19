import { eq } from 'drizzle-orm'
import { z } from 'zod'

/** Adds one bank question to the end of a topic's exercises or its test: "New question" in the topic editor. */
const Body = z.object({ questionId: z.number().int().positive(), slot: z.enum(['exercises', 'test']) })

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { questionId, slot } = await readValid(event, Body)
  const db = useDb()
  const [lesson] = await db.select({ questionIds: schema.lessons.questionIds, testQuestionIds: schema.lessons.testQuestionIds }).from(schema.lessons).where(eq(schema.lessons.id, id))
  if (!lesson) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const [q] = await db.select({ id: schema.questions.id }).from(schema.questions).where(eq(schema.questions.id, questionId))
  if (!q) throw createError({ statusCode: 400, statusMessage: `Question #${questionId} does not exist.` })
  const list = slot === 'test' ? lesson.testQuestionIds : lesson.questionIds
  if (list.includes(questionId)) return { ok: true }
  if (list.length >= LESSON_PROBLEMS_MAX) throw createError({ statusCode: 400, statusMessage: `A topic holds at most ${LESSON_PROBLEMS_MAX} questions here.` })
  const next = [...list, questionId]
  await db.update(schema.lessons).set(slot === 'test' ? { testQuestionIds: next, updatedAt: new Date() } : { questionIds: next, updatedAt: new Date() }).where(eq(schema.lessons.id, id))
  return { ok: true }
})
