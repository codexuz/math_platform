/**
 * Telegram sends the browser back here with a code. The code is exchanged for an ID token (with
 * the client secret and the PKCE verifier), the token is checked against Telegram's keys, and the
 * account is signed in or linked by telegramSignIn (server/utils/telegram-signin.ts).
 */
export default defineEventHandler(async (event) => {
  const q = getQuery(event)
  const flow = readFlow(getCookie(event, TG_FLOW_COOKIE))
  deleteCookie(event, TG_FLOW_COOKIE, { path: '/api/auth/telegram' })
  const fail = (code: string) => sendRedirect(event, `${flow?.mode === 'link' ? '/app/settings' : '/login'}?tg=${code}`)

  if (q.error) return fail('cancelled')
  if (!flow || typeof q.state !== 'string' || q.state !== flow.state || typeof q.code !== 'string' || !q.code) return fail('expired')
  limit(`tg-callback:${clientIp(event)}`, 30, 15 * 60_000)
  const client = await telegramClient()
  if (!client) return fail('off')

  const ep = telegramEndpointsFor()
  let claims: Record<string, unknown>
  try {
    const res = await fetch(ep.token, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${Buffer.from(`${client.clientId}:${client.clientSecret}`).toString('base64')}`,
        'Accept': 'application/json'
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: q.code,
        redirect_uri: telegramRedirectUri(event),
        client_id: client.clientId,
        code_verifier: flow.verifier
      }),
      signal: AbortSignal.timeout(15_000)
    })
    const body = await res.json().catch(() => ({})) as { id_token?: string, error?: string, error_description?: string }
    if (!res.ok || !body.id_token) {
      console.warn('[telegram] token exchange failed', res.status, body.error, body.error_description)
      return fail('failed')
    }
    claims = await verifyTelegramIdToken(body.id_token, { clientId: client.clientId, keys: telegramKeys(ep.jwks), nonce: flow.nonce })
  } catch (e) {
    console.warn('[telegram] sign-in failed:', (e as Error).message)
    return fail('failed')
  }
  let onb: OnbAnswers = {}
  try {
    onb = OnbAnswers.parse(JSON.parse(getCookie(event, ONB_COOKIE) || '{}'))
  } catch { /* no or broken onboarding answers: defaults */ }
  deleteCookie(event, ONB_COOKIE, { path: '/' })
  const res = await telegramSignIn(event, telegramProfile(claims), { mode: flow.mode, next: flow.next, onb })
  return res.ok ? sendRedirect(event, res.to) : fail(res.code)
})
