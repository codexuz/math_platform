import { and, eq } from 'drizzle-orm'

/** Saves a mock test's fields and the order of its questions. What is not sent stays; one with no questions goes back to a draft. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { questions, levelId, ...fields } = await readValid(event, MockBody)
  const { mock } = await mockInCourse(id)
  const db = useDb()
  const moved = levelId && levelId !== mock.levelId ? levelId : null
  if (moved) {
    const [level] = await db.select({ id: schema.courseLevels.id }).from(schema.courseLevels).where(and(eq(schema.courseLevels.id, moved), eq(schema.courseLevels.courseId, mock.courseId)))
    if (!level) throw createError({ statusCode: 400, statusMessage: 'That level is not in this course.' })
  }
  await db.transaction(async (tx) => {
    await tx.update(schema.mockTests).set({ ...fields, ...(moved ? { levelId: moved, position: await nextMockPosition(moved, tx) } : {}), updatedAt: new Date() }).where(eq(schema.mockTests.id, id))
    if (questions) await orderMockQuestions(tx, id, questions)
  })
  return keepMockWhole(id)
})
