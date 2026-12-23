/**
 * Sends the browser to Telegram to sign in (or, with ?link=1, to link Telegram to the signed-in
 * account). The state, PKCE verifier and nonce wait in a short-lived cookie for the callback.
 */
export default defineEventHandler(async (event) => {
  const q = getQuery(event)
  const link = q.link === '1'
  // The PIN ran out meanwhile: the page asks for it again.
  if (link && !(await parentGate(event, (await requireAccount(event)).id)).open) return sendRedirect(event, '/app/parents')
  const back = link ? '/app/parents' : '/login'
  const client = await telegramClient()
  if (!client) return sendRedirect(event, `${back}?tg=off`)
  limit(`tg-start:${clientIp(event)}`, 30, 15 * 60_000)

  const flow: TelegramFlow = {
    state: randomToken(),
    verifier: randomToken(48),
    nonce: randomToken(),
    next: safeNext(q.next, link ? '/app/parents?tg=linked' : '/app'),
    mode: link ? 'link' : 'login',
    at: Date.now()
  }
  setCookie(event, TG_FLOW_COOKIE, writeFlow(flow), { httpOnly: true, sameSite: 'lax', secure: !import.meta.dev, path: '/api/auth/telegram', maxAge: FLOW_MAX_AGE })
  return sendRedirect(event, telegramAuthUrl(telegramEndpointsFor(), {
    clientId: client.clientId,
    redirectUri: telegramRedirectUri(event),
    state: flow.state,
    verifier: flow.verifier,
    nonce: flow.nonce,
    phone: client.requestPhone && !link
  }))
})
