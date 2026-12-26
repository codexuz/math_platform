/**
 * Google sends the browser back here with a code. It is exchanged for an ID token (with the client
 * secret and the PKCE verifier), the token is checked against Google's keys, and the account is
 * signed in or linked by googleSignIn (server/utils/google.ts).
 */
export default defineEventHandler(async (event) => {
  const q = getQuery(event)
  const flow = readFlow(getCookie(event, GOOGLE_FLOW_COOKIE))
  deleteCookie(event, GOOGLE_FLOW_COOKIE, { path: '/api/auth/google' })
  const fail = (code: string) => sendRedirect(event, flow?.next.startsWith('/api/app/')
    ? `/api/app/handoff?error=${code}`
    : `${flow?.mode === 'link' ? '/app/profile' : '/login'}?google=${code}`)

  if (q.error) return fail(q.error === 'access_denied' ? 'cancelled' : 'failed')
  if (!flow || typeof q.state !== 'string' || q.state !== flow.state || typeof q.code !== 'string' || !q.code) return fail('expired')
  limit(`google-callback:${clientIp(event)}`, 30, 15 * 60_000)
  const client = await googleClient()
  if (!client) return fail('off')

  const ep = googleEndpointsFor()
  let claims: Record<string, unknown>
  try {
    const idToken = await exchangeCode(ep.token, { ...client, code: q.code, redirectUri: googleRedirectUri(event), verifier: flow.verifier })
    claims = await verifyGoogleIdToken(idToken, { clientId: client.clientId, keys: signingKeys(ep.jwks), nonce: flow.nonce })
  } catch (e) {
    console.warn('[google] sign-in failed:', (e as Error).message)
    return fail('failed')
  }
  const res = await googleSignIn(event, googleProfile(claims), { mode: flow.mode, next: flow.next })
  return res.ok ? sendRedirect(event, res.to) : fail(res.code)
})
