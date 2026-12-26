/**
 * The app's "Continue with Google": opened in the phone's browser (an auth session; Google refuses
 * to sign in inside web views) with the app's address to come back to. It ends at /api/app/handoff.
 */
export default defineEventHandler(async (event) => {
  const { redirect } = getQuery(event)
  if (!appRedirectAllowed(redirect)) throw createError({ statusCode: 400, statusMessage: 'Bad redirect' })
  limit(`app-google:${clientIp(event)}`, 30, 15 * 60_000)
  if (!await googleClient()) return sendRedirect(event, `${redirect}?error=off`)
  setCookie(event, APP_REDIRECT_COOKIE, redirect, { httpOnly: true, sameSite: 'lax', secure: !import.meta.dev, path: '/', maxAge: 15 * 60 })
  return sendRedirect(event, `/api/auth/google?next=${encodeURIComponent('/api/app/handoff')}`)
})
