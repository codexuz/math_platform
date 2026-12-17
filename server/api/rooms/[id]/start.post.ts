/** The host starts the room: everyone gets the first question. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  await startRoom(id, Number(getRouterParam(event, 'id')))
  return { ok: true }
})
