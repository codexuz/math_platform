/** A tutor chat as the student left it (its last messages), with today's allowance. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const place = readPlace(getQuery(event))
  await checkPlace(user.id, place)
  const { s, on: open } = await tutorOn()
  const on = open && !(await isChild(user.id))
  const rows = await tutorHistory(user.id, tutorThread(place), TUTOR_SHOWN)
  const left = on ? Math.max(0, s.tutor.dailyLimit - await aiUsedToday(user.id, 'tutor')) : 0
  return { enabled: on, left, limit: on ? s.tutor.dailyLimit : 0, messages: rows.map(tutorMessageView) }
})
