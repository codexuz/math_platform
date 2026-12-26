/**
 * Sends the browser to Google to sign in (or, with ?link=1, to link Google to the signed-in
 * account). The state, PKCE verifier and nonce wait in a short-lived cookie for the callback.
 */
export default defineEventHandler(async (event) => {
  const q = getQuery(event)
  const link = q.link === '1'
  if (link) await requireUser(event)
  const client = await googleClient()
  if (!client) return sendRedirect(event, `${link ? '/app/profile' : '/login'}?google=off`)
  limit(`google-start:${clientIp(event)}`, 30, 15 * 60_000)

  const flow: SignInFlow = {
    state: randomToken(),
    verifier: randomToken(48),
    nonce: randomToken(),
    next: safeNext(q.next, link ? '/app/profile?google=linked' : '/app'),
    mode: link ? 'link' : 'login',
    at: Date.now()
  }
  setCookie(event, GOOGLE_FLOW_COOKIE, writeFlow(flow), { httpOnly: true, sameSite: 'lax', secure: !import.meta.dev, path: '/api/auth/google', maxAge: FLOW_MAX_AGE })
  const lang = getCookie(event, 'lang')
  return sendRedirect(event, googleAuthUrl(googleEndpointsFor(), {
    clientId: client.clientId,
    redirectUri: googleRedirectUri(event),
    state: flow.state,
    verifier: flow.verifier,
    nonce: flow.nonce,
    lang: lang === 'ru' || lang === 'en' ? lang : 'uz'
  }))
})
