export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const [row] = await useDb().insert(schema.words).values(await readValid(event, WordBody)).onConflictDoNothing().returning({ id: schema.words.id })
  if (!row) throw createError({ statusCode: 409, statusMessage: 'That key is taken.' })
  return row
})
