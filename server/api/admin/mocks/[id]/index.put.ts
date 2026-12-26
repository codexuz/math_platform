import { eq } from 'drizzle-orm'

/** Saves a mock test's fields and the order of its questions. What is not sent stays; one with no questions goes back to a draft. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { questions, ...fields } = await readValid(event, MockBody)
  await mockInCourse(id)
  await useDb().transaction(async (tx) => {
    await tx.update(schema.mockTests).set({ ...fields, updatedAt: new Date() }).where(eq(schema.mockTests.id, id))
    if (questions) await orderMockQuestions(tx, id, questions)
  })
  return keepMockWhole(id)
})
