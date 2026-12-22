/** Whether the AI tutor is on for students, and how many messages they have left today. */
export default defineEventHandler(async (event): Promise<TutorStatus> => {
  const user = await requireUser(event)
  const { s, on } = await tutorOn()
  if (!on || await isChild(user.id)) return { enabled: false, left: 0, limit: 0 }
  return { enabled: true, left: Math.max(0, s.tutor.dailyLimit - await aiUsedToday(user.id, 'tutor')), limit: s.tutor.dailyLimit }
})
