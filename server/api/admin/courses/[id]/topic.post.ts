/** The bank topic for questions written in this course. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return { id: await courseTopic(idParam(getRouterParam(event, 'id'))) }
})
