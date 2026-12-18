import { z } from 'zod'

const Body = z.object({
  /** The ID token Telegram's login widget handed the page. */
  idToken: z.string().min(20).max(8000),
  mode: z.enum(['login', 'link']).default('login'),
  next: z.string().max(300).optional(),
  onb: OnbAnswers.optional()
})

/**
 * Sign-in with Telegram's login widget (oauth.telegram.org/js/telegram-login.js). The widget's ID
 * token is checked like the redirect flow's: Telegram's keys, issuer, this bot as audience, not
 * expired, and the nonce this browser was given. Then the account is signed in, linked or made.
 * Answers with where to go next.
 */
export default defineEventHandler(async (event) => {
  limit(`tg-widget:${clientIp(event)}`, 30, 15 * 60_000)
  const body = await readValid(event, Body)
  const nonce = getCookie(event, TG_NONCE_COOKIE)
  deleteCookie(event, TG_NONCE_COOKIE, { path: '/api/auth/telegram' })
  const widget = await telegramWidget()
  if (!widget) throw createError({ statusCode: 409, statusMessage: 'off' })
  if (!nonce) throw createError({ statusCode: 400, statusMessage: 'expired' })
  if (body.mode === 'link') await requireUser(event)

  let claims: Record<string, unknown>
  try {
    claims = await verifyTelegramIdToken(body.idToken, { clientId: widget.clientId, keys: telegramKeys(telegramEndpointsFor().jwks), nonce })
  } catch (e) {
    console.warn('[telegram] widget sign-in failed:', (e as Error).message)
    throw createError({ statusCode: 401, statusMessage: 'failed' })
  }
  if (claims.nonce !== nonce) throw createError({ statusCode: 401, statusMessage: 'failed' })
  const next = safeNext(body.next, body.mode === 'link' ? '/app/settings?tg=linked' : '/app')
  const res = await telegramSignIn(event, telegramProfile(claims), { mode: body.mode, next, onb: body.onb })
  if (!res.ok) throw createError({ statusCode: 409, statusMessage: res.code })
  return { to: res.to }
})
