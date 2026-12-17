import { eq } from 'drizzle-orm'

/** A test with its questions in order (Uzbek text, type, topic) and the template it follows. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const [test] = await useDb().select().from(schema.tests).where(eq(schema.tests.id, id))
  if (!test) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return { ...test, template: await getTemplate(test.exam), questions: await questionSummaries(test.questionIds) }
})
