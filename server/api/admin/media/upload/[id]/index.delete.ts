/** Gives up an upload; what arrived of it is removed. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const row = await uploadOf(event, user.id)
  if (row) await dropUpload(row)
  return { ok: true }
})
