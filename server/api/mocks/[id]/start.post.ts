/** Starts a try at a mock test, or goes on with the open one. Gives the try's id. */
export default defineEventHandler(async (event) => {
  const { id: userId } = await requireUser(event)
  limit(`start:${userId}`, 60, 60 * 60_000)
  return { id: await startMock(userId, idParam(getRouterParam(event, 'id'))) }
})
