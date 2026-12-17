/** A room as the player sees it; polled every couple of seconds for the live table. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  return roomView(id, Number(getRouterParam(event, 'id')))
})
