/**
 * The app's "Continue with Telegram": opened in the phone's browser (an auth session) with the
 * app's address to come back to. Telegram's redirect sign-in is used when it is set up, else a page
 * with Telegram's login widget; both end at /api/app/handoff.
 */

export default defineEventHandler(async (event) => {
  const { redirect } = getQuery(event)
  if (!appRedirectAllowed(redirect)) throw createError({ statusCode: 400, statusMessage: 'Bad redirect' })
  limit(`app-tg:${clientIp(event)}`, 30, 15 * 60_000)
  setCookie(event, APP_REDIRECT_COOKIE, redirect, { httpOnly: true, sameSite: 'lax', secure: !import.meta.dev, path: '/', maxAge: 15 * 60 })
  const next = '/api/app/handoff'
  if (await telegramClient()) return sendRedirect(event, `/api/auth/telegram?next=${encodeURIComponent(next)}`)
  if (await telegramWidget()) return sendRedirect(event, `/app-auth`)
  return sendRedirect(event, `${redirect}?error=off`)
})
