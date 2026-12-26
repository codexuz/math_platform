/**
 * Sign in with Apple, for the iPhone app: the phone's own sheet gives the app an identity token and a
 * one-time code, and the server checks them (https://developer.apple.com/documentation/signinwithapplerestapi).
 * Pure helpers, free of Nuxt so tests can import them.
 */
import { importPKCS8, jwtVerify, SignJWT, type JWTVerifyGetKey } from 'jose'

export const APPLE_ISSUER = 'https://appleid.apple.com'
/** The app's bundle id (mobile/app.json): who Apple's tokens for the app are made out to. */
export const APPLE_APP_ID = 'uz.botalogim.app'

export interface AppleEndpoints { token: string, revoke: string, jwks: string }
/** Apple's addresses, or those of a stand-in server for trying it locally. */
export const appleEndpoints = (base = APPLE_ISSUER): AppleEndpoints => ({ token: `${base}/auth/token`, revoke: `${base}/auth/revoke`, jwks: `${base}/auth/keys` })

/** Checks an identity token (signed by Apple, for this app, not expired) and gives the account's id. */
export async function verifyAppleToken(token: string, o: { keys: JWTVerifyGetKey, appIds?: string[] }) {
  const { payload } = await jwtVerify(token, o.keys, {
    issuer: APPLE_ISSUER,
    audience: o.appIds ?? [APPLE_APP_ID],
    algorithms: ['RS256'],
    clockTolerance: 60,
    requiredClaims: ['sub', 'exp', 'iat']
  })
  if (!payload.sub) throw new Error('no sub')
  return payload.sub
}

export interface AppleKey { teamId: string, keyId: string, privateKey: string }
export const isAppleId = (v: string) => /^[A-Z0-9]{10}$/.test(v)

/** A key pasted into an environment variable often has `\n` for its line breaks. */
export const applePem = (v: string) => v.trim().replace(/\\n/g, '\n')

/** What proves to Apple that the server belongs to the app's developer: signed anew for each request. */
export async function appleClientSecret(k: AppleKey) {
  return new SignJWT({}).setProtectedHeader({ alg: 'ES256', kid: k.keyId })
    .setIssuer(k.teamId).setIssuedAt().setExpirationTime('5m').setAudience(APPLE_ISSUER).setSubject(APPLE_APP_ID)
    .sign(await importPKCS8(applePem(k.privateKey), 'ES256'))
}

async function post(url: string, k: AppleKey, fields: Record<string, string>) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: APPLE_APP_ID, client_secret: await appleClientSecret(k), ...fields }),
    signal: AbortSignal.timeout(8_000)
  })
  const body = await res.json().catch(() => ({})) as { refresh_token?: string, error?: string }
  if (!res.ok) throw new Error(`Apple: ${res.status} ${body.error ?? ''}`.trim())
  return body
}

/** Trades the app's one-time code for the token that can end the sign-in later. */
export const appleRefreshToken = async (url: string, k: AppleKey, code: string) => (await post(url, k, { grant_type: 'authorization_code', code })).refresh_token ?? null

/** Ends the app's access to the person's Apple account. */
export const revokeApple = (url: string, k: AppleKey, token: string) => post(url, k, { token, token_type_hint: 'refresh_token' })
