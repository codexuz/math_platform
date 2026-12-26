import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLocalJWKSet, decodeProtectedHeader, exportJWK, exportPKCS8, generateKeyPair, jwtVerify, SignJWT } from 'jose'
import { APPLE_APP_ID, appleClientSecret, appleEndpoints, isAppleId, verifyAppleToken } from '../server/utils/apple-kit'
import appConfig from '../mobile/app.json' with { type: 'json' }

test('identity tokens are accepted only when Apple signed them for this app', async () => {
  const { publicKey, privateKey } = await generateKeyPair('RS256', { extractable: true })
  const stranger = await generateKeyPair('RS256')
  const keys = createLocalJWKSet({ keys: [{ ...(await exportJWK(publicKey)), kid: 'k', alg: 'RS256' }] })
  const sign = (o: { iss?: string, aud?: string, exp?: number | string, key?: CryptoKey } = {}) => new SignJWT({}).setProtectedHeader({ alg: 'RS256', kid: 'k' })
    .setIssuer(o.iss ?? 'https://appleid.apple.com').setAudience(o.aud ?? APPLE_APP_ID).setSubject('001.abc').setIssuedAt().setExpirationTime(o.exp ?? '10m').sign(o.key ?? privateKey)
  assert.equal(await verifyAppleToken(await sign(), { keys }), '001.abc')
  await assert.rejects(verifyAppleToken(await sign({ aud: 'com.other.app' }), { keys }))
  await assert.rejects(verifyAppleToken(await sign({ aud: 'host.exp.Exponent' }), { keys }))
  await assert.rejects(verifyAppleToken(await sign({ iss: 'https://evil.example' }), { keys }))
  await assert.rejects(verifyAppleToken(await sign({ exp: Math.floor(Date.now() / 1000) - 3600 }), { keys }))
  await assert.rejects(verifyAppleToken(await sign({ key: stranger.privateKey }), { keys }))
})

test('the server proves itself to Apple with a short-lived ES256 token', async () => {
  const { publicKey, privateKey } = await generateKeyPair('ES256', { extractable: true })
  const pem = await exportPKCS8(privateKey)
  // As pasted into an environment variable, with \n for the line breaks.
  const secret = await appleClientSecret({ teamId: 'TEAM123456', keyId: 'KEY1234567', privateKey: pem.replace(/\n/g, '\\n') })
  assert.deepEqual(decodeProtectedHeader(secret), { alg: 'ES256', kid: 'KEY1234567' })
  const { payload } = await jwtVerify(secret, publicKey, { issuer: 'TEAM123456', audience: 'https://appleid.apple.com', subject: APPLE_APP_ID })
  assert.equal(payload.exp! - payload.iat!, 300)
  await assert.rejects(appleClientSecret({ teamId: 'T', keyId: 'K', privateKey: 'not a key' }))
})

test('Apple’s addresses, ids, and the app’s own id', () => {
  assert.deepEqual(appleEndpoints(), { token: 'https://appleid.apple.com/auth/token', revoke: 'https://appleid.apple.com/auth/revoke', jwks: 'https://appleid.apple.com/auth/keys' })
  assert.ok(isAppleId('ABCDE12345'))
  for (const bad of ['', 'abcde12345', 'ABC']) assert.equal(isAppleId(bad), false)
  assert.equal(appConfig.expo.ios.bundleIdentifier, APPLE_APP_ID)
  assert.equal(appConfig.expo.ios.usesAppleSignIn, true)
})
