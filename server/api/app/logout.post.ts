/** Signs the app out: its token stops working. */
export default defineEventHandler(async (event) => {
  await revokeAppToken(event)
  return { ok: true }
})
