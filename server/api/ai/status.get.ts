/** Whether "Explain with AI" is on for students, and how many explanations are left today. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const s = await aiSettings()
  const on = !!(s.provider && s.explain.enabled && s[s.provider].apiKey && s[s.provider].model)
  if (!on) return { explain: false, left: 0 }
  return { explain: true, left: Math.max(0, s.explain.dailyLimit - await aiUsedToday(user.id, 'explain')) }
})
