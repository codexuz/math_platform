/** Starts a tutor chat over: its messages are deleted. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const place = readPlace(getQuery(event))
  await checkPlace(user.id, place)
  await clearTutorThread(user.id, tutorThread(place))
  return { ok: true }
})
