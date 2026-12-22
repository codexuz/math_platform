/** Has AI translate what the course has no Russian or English for. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  await subjectOf(id)
  await providerConfig()
  return { jobId: await translatingJob(id) ?? (await enqueue('ai.translate', { courseId: id }, user.id)).id }
})
