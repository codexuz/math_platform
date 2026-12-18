/**
 * A fresh nonce for the login widget. It waits in a short-lived httpOnly cookie, and the ID token
 * the widget brings back must carry it, so a token cannot be replayed on another browser.
 */
export default defineEventHandler(async (event) => {
  limit(`tg-nonce:${clientIp(event)}`, 60, 15 * 60_000)
  const nonce = randomToken()
  setCookie(event, TG_NONCE_COOKIE, nonce, { httpOnly: true, sameSite: 'lax', secure: !import.meta.dev, path: '/api/auth/telegram', maxAge: FLOW_MAX_AGE })
  return { nonce }
})
