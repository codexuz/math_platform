export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  const body = await readValid(event, QuestionBody)
  assertQuestion(body)
  const [row] = await useDb().insert(schema.questions).values({ ...body, createdBy: admin.id }).returning({ id: schema.questions.id })
  return row
})
