/**
 * Telegram sends the browser back here with a code. The code is exchanged for an ID token (with
 * the client secret and the PKCE verifier), the token is checked against Telegram's keys, and the
 * account is signed in or linked by telegramSignIn (server/utils/telegram-signin.ts).
 */
export default defineEventHandler(async (event) => {
  const q = getQuery(event)
  const flow = readFlow(getCookie(event, TG_FLOW_COOKIE))
  deleteCookie(event, TG_FLOW_COOKIE, { path: '/api/auth/telegram' })
  const fail = (code: string) => sendRedirect(event, flow?.next.startsWith('/api/app/')
    ? `/api/app/handoff?error=${code}`
    : `${flow?.mode === 'link' ? '/app/profile' : '/login'}?tg=${code}`)

  if (q.error) return fail('cancelled')
  if (!flow || typeof q.state !== 'string' || q.state !== flow.state || typeof q.code !== 'string' || !q.code) return fail('expired')
  limit(`tg-callback:${clientIp(event)}`, 30, 15 * 60_000)
  const client = await telegramClient()
  if (!client) return fail('off')

  const ep = telegramEndpointsFor()
  let claims: Record<string, unknown>
  try {
    const idToken = await exchangeCode(ep.token, { ...client, code: q.code, redirectUri: telegramRedirectUri(event), verifier: flow.verifier })
    claims = await verifyTelegramIdToken(idToken, { clientId: client.clientId, keys: signingKeys(ep.jwks), nonce: flow.nonce })
  } catch (e) {
    console.warn('[telegram] sign-in failed:', (e as Error).message)
    return fail('failed')
  }
  const res = await telegramSignIn(event, telegramProfile(claims), { mode: flow.mode, next: flow.next })
  return res.ok ? sendRedirect(event, res.to) : fail(res.code)
})
