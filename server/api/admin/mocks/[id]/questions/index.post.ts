import { eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ questions: z.array(QuestionBody).min(1).max(20) })

/** Adds questions at the end of a mock test: one a teacher wrote, or the picked ones of AI. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { questions } = await readValid(event, Body)
  questions.forEach(assertMockQuestion)
  const ids = await useDb().transaction(async (tx) => {
    // The lock keeps two adds at once from taking the same place.
    const [mock] = await tx.select({ id: schema.mockTests.id }).from(schema.mockTests).where(eq(schema.mockTests.id, id)).for('update')
    if (!mock) throw createError({ statusCode: 404, statusMessage: 'Not found' })
    return addMockQuestions(tx, id, questions, user.id)
  })
  return { ids, ...await keepMockWhole(id) }
})
