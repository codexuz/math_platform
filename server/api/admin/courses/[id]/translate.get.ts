/** How much of the course is in Russian and English, and the job that is translating it now. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  return { ...await translationState(id, await subjectOf(id)), jobId: await translatingJob(id), ai: !!(await aiSettings()).provider }
})
