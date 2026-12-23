/** The end of the app's Telegram sign-in in the browser: back to the app with a one-time code. */
export default defineEventHandler(async (event) => {
  const back = getCookie(event, APP_REDIRECT_COOKIE)
  if (!appRedirectAllowed(back)) throw createError({ statusCode: 400, statusMessage: 'Start the sign-in from the app' })
  deleteCookie(event, APP_REDIRECT_COOKIE, { path: '/' })
  const sep = back.includes('?') ? '&' : '?'
  const { error } = getQuery(event)
  if (typeof error === 'string') return sendRedirect(event, `${back}${sep}error=${encodeURIComponent(error.slice(0, 20))}`)
  // The account that signed in, even if the website was playing as a child.
  const { user, secure } = await getUserSession(event)
  // A child's own session never turns into an app sign-in.
  if (!user || await isChild(user.id)) return sendRedirect(event, `${back}${sep}error=failed`)
  // The browser's own session is not needed any more.
  await clearUserSession(event)
  return sendRedirect(event, `${back}${sep}code=${await createHandoff(user.id, 'token', secure?.parentUntil)}`)
})
