/** The parents' page was left: the PIN is asked again next time. */
export default defineEventHandler(async (event) => {
  await requireAccount(event)
  await setParentOpen(event, false)
  return { ok: true }
})
