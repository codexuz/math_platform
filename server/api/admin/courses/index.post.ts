/** Adds a course (a draft until published). */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readValid(event, CourseBody)
  const [row] = await useDb().insert(schema.courses).values(body).onConflictDoNothing().returning({ id: schema.courses.id })
  if (!row) throw createError({ statusCode: 409, statusMessage: 'That slug is taken.' })
  return row
})
