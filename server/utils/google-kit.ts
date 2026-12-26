/**
 * Sign in with Google (https://developers.google.com/identity/openid-connect/openid-connect): the
 * authorization code flow with PKCE. Pure helpers, free of Nuxt so tests can import them.
 */
import { jwtVerify, type JWTVerifyGetKey } from 'jose'
import { pkceChallenge } from './oauth-kit'

/** Google writes its name in ID tokens in either way. */
export const GOOGLE_ISSUERS = ['https://accounts.google.com', 'accounts.google.com']
/** What a Client ID from Google Cloud Console looks like. */
export const isGoogleClientId = (v: string) => /^[\w-]+\.apps\.googleusercontent\.com$/.test(v)

export interface GoogleEndpoints { auth: string, token: string, jwks: string }
/** Google's addresses, or those of a stand-in server for trying it locally. */
export const googleEndpoints = (base?: string): GoogleEndpoints => (base
  ? { auth: `${base}/auth`, token: `${base}/token`, jwks: `${base}/certs` }
  : { auth: 'https://accounts.google.com/o/oauth2/v2/auth', token: 'https://oauth2.googleapis.com/token', jwks: 'https://www.googleapis.com/oauth2/v3/certs' })

export function googleAuthUrl(ep: GoogleEndpoints, i: { clientId: string, redirectUri: string, state: string, verifier: string, nonce: string, lang?: string }) {
  const u = new URL(ep.auth)
  u.search = new URLSearchParams({
    client_id: i.clientId,
    redirect_uri: i.redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state: i.state,
    nonce: i.nonce,
    code_challenge: pkceChallenge(i.verifier),
    code_challenge_method: 'S256',
    // School computers and family phones are shared: always ask which account.
    prompt: 'select_account',
    ...(i.lang ? { hl: i.lang } : {})
  }).toString()
  return u.toString()
}

export interface GoogleProfile { sub: string, name: string, /** Only an address Google has checked. */ email: string | null }

/** The account in a verified ID token's claims. */
export function googleProfile(c: Record<string, unknown>): GoogleProfile {
  const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null)
  const email = c.email_verified === true || c.email_verified === 'true' ? str(c.email)?.toLowerCase().slice(0, 254) ?? null : null
  return { sub: String(c.sub), name: (str(c.name) ?? str(c.given_name) ?? email?.split('@')[0] ?? 'Google').slice(0, 60), email }
}

/** Checks an ID token: signed by Google for this client, not expired, and carrying our nonce. */
export async function verifyGoogleIdToken(token: string, o: { clientId: string, keys: JWTVerifyGetKey, nonce: string }) {
  const { payload } = await jwtVerify(token, o.keys, {
    issuer: GOOGLE_ISSUERS,
    audience: o.clientId,
    algorithms: ['RS256'],
    clockTolerance: 60,
    requiredClaims: ['sub', 'exp', 'iat']
  })
  if (payload.nonce !== o.nonce) throw new Error('nonce mismatch')
  return payload as Record<string, unknown>
}
