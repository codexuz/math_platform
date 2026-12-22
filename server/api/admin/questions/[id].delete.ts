import { eq } from 'drizzle-orm'

/** Deletes a question with learners' answers to it; what they scored stays. A step left empty goes back to a draft. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const [row] = await useDb().delete(schema.questions).where(eq(schema.questions.id, id)).returning({ lessonId: schema.questions.lessonId })
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return keepWhole(row.lessonId)
})
