import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose'
import { googleAuthUrl, googleEndpoints, googleProfile, isGoogleClientId, verifyGoogleIdToken } from '../server/utils/google-kit'
import { pkceChallenge } from '../server/utils/oauth-kit'

const CLIENT = '42-abc.apps.googleusercontent.com'

test('the link to Google carries PKCE, state, nonce and asks which account', () => {
  const url = new URL(googleAuthUrl(googleEndpoints(), { clientId: CLIENT, redirectUri: 'https://x.uz/api/auth/google/callback', state: 's', verifier: 'v', nonce: 'n', lang: 'uz' }))
  assert.equal(url.origin + url.pathname, 'https://accounts.google.com/o/oauth2/v2/auth')
  assert.deepEqual(Object.fromEntries(url.searchParams), {
    client_id: CLIENT, redirect_uri: 'https://x.uz/api/auth/google/callback', response_type: 'code', scope: 'openid email profile',
    state: 's', nonce: 'n', code_challenge: pkceChallenge('v'), code_challenge_method: 'S256', prompt: 'select_account', hl: 'uz'
  })
})

test('ID tokens are accepted only when Google signed them for this client and this sign-in', async () => {
  const { publicKey, privateKey } = await generateKeyPair('RS256', { extractable: true })
  const stranger = await generateKeyPair('RS256')
  const keys = createLocalJWKSet({ keys: [{ ...(await exportJWK(publicKey)), kid: 'k', alg: 'RS256' }] })
  const sign = (o: { iss?: string, aud?: string, exp?: number | string, nonce?: string | null, key?: CryptoKey } = {}) =>
    new SignJWT({ name: 'Ali', ...(o.nonce === null ? {} : { nonce: o.nonce ?? 'n1' }) }).setProtectedHeader({ alg: 'RS256', kid: 'k' })
      .setIssuer(o.iss ?? 'https://accounts.google.com').setAudience(o.aud ?? CLIENT).setSubject('77').setIssuedAt().setExpirationTime(o.exp ?? '1h').sign(o.key ?? privateKey)
  const check = async (token: Promise<string>) => verifyGoogleIdToken(await token, { clientId: CLIENT, keys, nonce: 'n1' })

  assert.equal((await check(sign())).sub, '77')
  assert.equal((await check(sign({ iss: 'accounts.google.com' }))).sub, '77')
  await assert.rejects(check(sign({ aud: 'other.apps.googleusercontent.com' })))
  await assert.rejects(check(sign({ iss: 'https://evil.example' })))
  await assert.rejects(check(sign({ exp: Math.floor(Date.now() / 1000) - 3600 })))
  await assert.rejects(check(sign({ nonce: 'other' })))
  await assert.rejects(check(sign({ nonce: null })))
  await assert.rejects(check(sign({ key: stranger.privateKey })))
})

test('the profile: a name, and only an address Google has checked', () => {
  assert.deepEqual(googleProfile({ sub: '77', name: 'Ali Valiyev', email: 'Ali@Example.com', email_verified: true }), { sub: '77', name: 'Ali Valiyev', email: 'ali@example.com' })
  assert.equal(googleProfile({ sub: '1', name: 'Ali', email: 'a@b.uz', email_verified: false }).email, null)
  assert.equal(googleProfile({ sub: '1', email: 'a@b.uz', email_verified: true }).name, 'a')
  assert.equal(googleProfile({ sub: '1' }).name, 'Google')
})

test('a Client ID looks like Google’s', () => {
  assert.ok(isGoogleClientId(CLIENT))
  for (const bad of ['', '123456789', 'x.apps.googleusercontent.com.evil.example', 'GOCSPX-secret']) assert.equal(isGoogleClientId(bad), false)
})
