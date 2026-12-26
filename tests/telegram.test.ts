import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createHash } from 'node:crypto'
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT, type JWK } from 'jose'
import { pkceChallenge, readFlow, safeNext, writeFlow } from '../server/utils/oauth-kit'
import { envAdminMatch, telegramAuthUrl, telegramEndpoints, telegramProfile, verifyTelegramIdToken, TELEGRAM_ISSUER } from '../server/utils/telegram-kit'

async function signer(alg: 'RS256' | 'ES256' | 'EdDSA' = 'RS256', kid = 'k1') {
  const { publicKey, privateKey } = await generateKeyPair(alg, { extractable: true })
  const jwk: JWK = { ...(await exportJWK(publicKey)), kid, alg }
  const sign = (claims: Record<string, unknown>, o: { iss?: string, aud?: string, exp?: string | number } = {}) =>
    new SignJWT(claims).setProtectedHeader({ alg, kid }).setIssuer(o.iss ?? TELEGRAM_ISSUER).setAudience(o.aud ?? '123456789')
      .setSubject('1234123412341234123').setIssuedAt().setExpirationTime(o.exp ?? '1h').sign(privateKey)
  return { jwk, sign }
}

test('the sign-in link carries PKCE (S256), state, nonce and the scopes', () => {
  const verifier = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'
  assert.equal(pkceChallenge(verifier), 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM') // RFC 7636 appendix B
  const url = new URL(telegramAuthUrl(telegramEndpoints(), { clientId: '42', redirectUri: 'https://x.uz/api/auth/telegram/callback', state: 's', verifier, nonce: 'n', phone: true }))
  assert.equal(url.origin + url.pathname, 'https://oauth.telegram.org/auth')
  const p = Object.fromEntries(url.searchParams)
  assert.deepEqual(
    { ...p },
    { client_id: '42', redirect_uri: 'https://x.uz/api/auth/telegram/callback', response_type: 'code', scope: 'openid profile phone', state: 's', nonce: 'n', code_challenge: pkceChallenge(verifier), code_challenge_method: 'S256' }
  )
  const noPhone = new URL(telegramAuthUrl(telegramEndpoints(), { clientId: '42', redirectUri: 'r', state: 's', verifier, nonce: 'n', phone: false }))
  assert.equal(noPhone.searchParams.get('scope'), 'openid profile')
  assert.equal(createHash('sha256').update(verifier).digest('base64url'), pkceChallenge(verifier))
})

test('the flow cookie round-trips, expires and only allows paths on this site', () => {
  const f = { state: 'a', verifier: 'b', nonce: 'c', next: '/app/test', mode: 'login' as const, at: Date.now() }
  assert.deepEqual(readFlow(writeFlow(f)), f)
  assert.equal(readFlow(writeFlow({ ...f, at: Date.now() - 11 * 60_000 })), null)
  assert.equal(readFlow('not-json'), null)
  assert.equal(readFlow(undefined), null)
  assert.equal(readFlow(writeFlow({ ...f, next: 'https://evil.example' }))!.next, '/app')
  for (const bad of ['//evil.example', '/\\evil.example', 'https://evil.example', 'javascript:alert(1)', '', 42]) assert.equal(safeNext(bad), '/app')
  assert.equal(safeNext('/app/settings?tg=linked'), '/app/settings?tg=linked')
})

test('ID tokens are accepted only when Telegram signed them for this bot', async () => {
  const rs = await signer('RS256', 'rs')
  const es = await signer('ES256', 'es')
  const ed = await signer('EdDSA', 'ed')
  const keys = createLocalJWKSet({ keys: [rs.jwk, es.jwk, ed.jwk] })
  const claims = { id: 987654321, name: 'Ali Valiyev', preferred_username: 'ali', nonce: 'n1' }

  for (const s of [rs, es, ed]) {
    const c = await verifyTelegramIdToken(await s.sign(claims), { clientId: '123456789', keys, nonce: 'n1' })
    assert.equal(c.sub, '1234123412341234123')
  }
  // No nonce in the token is fine (the code flow is already bound by state and PKCE).
  await verifyTelegramIdToken(await rs.sign({ id: 1 }), { clientId: '123456789', keys, nonce: 'n1' })

  const reject = async (token: Promise<string>, o: Partial<{ clientId: string, nonce: string }> = {}) =>
    assert.rejects(verifyTelegramIdToken(await token, { clientId: o.clientId ?? '123456789', keys, nonce: o.nonce ?? 'n1' }))
  await reject(rs.sign(claims, { aud: '999' })) // another bot
  await reject(rs.sign(claims, { iss: 'https://evil.example' }))
  await reject(rs.sign(claims, { exp: Math.floor(Date.now() / 1000) - 3600 })) // expired
  await reject(rs.sign({ ...claims, nonce: 'other' })) // replayed from another sign-in
  const stranger = await signer('RS256', 'rs') // same kid, different key
  await reject(stranger.sign(claims))
  const [h, p] = (await rs.sign(claims)).split('.')
  const forged = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(p!, 'base64url').toString()), id: 1 })).toString('base64url')
  await reject(Promise.resolve(`${h}.${forged}.${(await rs.sign(claims)).split('.')[2]}`)) // changed claims
  const none = `${Buffer.from('{"alg":"none"}').toString('base64url')}.${p}.`
  await reject(Promise.resolve(none))
})

test('the profile: name, username and only checked Uzbek numbers', () => {
  const p = telegramProfile({ sub: '77', id: 987654321, name: 'Ali Valiyev', preferred_username: 'ali', phone_number: '998901234567', phone_number_verified: true })
  assert.deepEqual(p, { sub: '77', id: 987654321, name: 'Ali Valiyev', username: 'ali', phone: '+998901234567' })
  assert.equal(telegramProfile({ sub: '1', phone_number: '+998 90 123 45 67' }).phone, '+998901234567')
  assert.equal(telegramProfile({ sub: '1', phone_number: '971577777777' }).phone, null) // other countries are not used
  assert.equal(telegramProfile({ sub: '1', phone_number: '998901234567', phone_number_verified: false }).phone, null)
  assert.equal(telegramProfile({ sub: '1', given_name: 'Ali', family_name: 'V' }).name, 'Ali V')
  assert.equal(telegramProfile({ sub: '1', preferred_username: '@ali' }).name, '@ali')
  assert.equal(telegramProfile({ sub: '1' }).name, 'Telegram')
  assert.equal(telegramProfile({ sub: '1', id: '123' }).id, 123)
  assert.equal(telegramProfile({ sub: '1', name: 'x'.repeat(200) }).name.length, 60)
})

test('ADMIN_TELEGRAM names admins by Telegram id or username', () => {
  const me = { id: 123456789, username: 'Ali_Admin' }
  assert.equal(envAdminMatch(undefined, me), false)
  assert.equal(envAdminMatch('', me), false)
  assert.equal(envAdminMatch('123456789', me), true)
  assert.equal(envAdminMatch('999, 123456789', me), true)
  assert.equal(envAdminMatch('@ali_admin', me), true)
  assert.equal(envAdminMatch('ali_admin 42', me), true)
  assert.equal(envAdminMatch('12345678', me), false)
  assert.equal(envAdminMatch('@ali', me), false)
  assert.equal(envAdminMatch('ali_admin', { id: 1, username: null }), false)
  assert.equal(envAdminMatch('1', { id: null, username: null }), false)
})
