/** Random match: finds an opponent waiting for a duel, or opens one (a bot joins if nobody comes). */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  limit(`duel:${id}`, 60, 60 * 60_000)
  return { id: await findDuel(id) }
})
