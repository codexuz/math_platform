export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readValid(event, TopicBody)
  const [row] = await useDb().insert(schema.topics).values(body).onConflictDoNothing().returning({ id: schema.topics.id })
  if (!row) throw createError({ statusCode: 409, statusMessage: 'That slug is taken.' })
  return row
})
