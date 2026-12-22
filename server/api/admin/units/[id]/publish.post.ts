/** Publishes every step of a unit that is ready; the ones still missing something stay drafts. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const steps = await builderSteps({ unitId: idParam(getRouterParam(event, 'id')) })
  const drafts = steps.filter(s => s.status === 'draft')
  const ready = drafts.filter(s => !stepGap(s, steps)).map(s => s.id)
  await publishSteps(ready)
  return { published: ready.length, left: drafts.length - ready.length }
})
