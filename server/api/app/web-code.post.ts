/** A one-time code for opening a page of the site, signed in, inside the app's web view. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  limit(`app-web:${user.id}`, 60, 15 * 60_000)
  return { code: await createHandoff(user.id, 'web') }
})
