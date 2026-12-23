/** All parts are in: the file joins the library. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const row = await uploadOf(event, user.id)
  const m = row ? await finishUpload(row) : await finishedUpload(getRouterParam(event, 'id') ?? '')
  if (!m) throw createError({ statusCode: 404, statusMessage: 'This upload is over. Start again.' })
  return mediaView(m)
})
