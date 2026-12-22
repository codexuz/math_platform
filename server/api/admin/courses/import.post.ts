/** Adds the course of a saved file as a new draft. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  return courseFromFile(await readValid(event, CourseFile), user.id)
})
