/**
 * Opens a page of the site inside the app's web view: the one-time code starts a cookie session
 * there, and `mm_app` tells the pages they are inside the app (no site navigation around them).
 */
export default defineEventHandler(async (event) => {
  const { code, to } = getQuery(event)
  const user = await takeHandoff(code, 'web')
  if (!user) throw createError({ statusCode: 401, statusMessage: 'This link has expired. Open the page again from the app.' })
  setCookie(event, 'mm_app', '1', { sameSite: 'lax', secure: !import.meta.dev, path: '/' })
  const next = safeNext(to)
  await signIn(event, user, next)
  return sendRedirect(event, next)
})
