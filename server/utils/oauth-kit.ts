/**
 * What the redirect sign-ins (Telegram's and Google's: OpenID Connect, the authorization code flow
 * with PKCE) share. Free of Nuxt so tests can import it.
 */
import { createHash, randomBytes } from 'node:crypto'
import { createRemoteJWKSet, type JWTVerifyGetKey } from 'jose'

const b64url = (b: Buffer) => b.toString('base64url')
export const randomToken = (bytes = 32) => b64url(randomBytes(bytes))
/** PKCE: the S256 challenge of a verifier. */
export const pkceChallenge = (verifier: string) => b64url(createHash('sha256').update(verifier).digest())

/** What the app keeps between sending the user to Telegram or Google and their return (in a cookie). */
export interface SignInFlow { state: string, verifier: string, nonce: string, next: string, mode: 'login' | 'link', at: number }
export const FLOW_MAX_AGE = 10 * 60

/** A path inside this site to go to after signing in, never another site. */
export const safeNext = (v: unknown, fallback = '/app') =>
  (typeof v === 'string' && /^\/(?![/\\])[\w\-./?=&%#]*$/.test(v) && v.length <= 300 ? v : fallback)

export function readFlow(raw: string | undefined, now = Date.now()): SignInFlow | null {
  if (!raw) return null
  try {
    const f = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8')) as SignInFlow
    if (typeof f.state !== 'string' || typeof f.verifier !== 'string' || typeof f.nonce !== 'string') return null
    if (typeof f.at !== 'number' || now - f.at > FLOW_MAX_AGE * 1000) return null
    return { ...f, next: safeNext(f.next), mode: f.mode === 'link' ? 'link' : 'login' }
  } catch {
    return null
  }
}
export const writeFlow = (f: SignInFlow) => Buffer.from(JSON.stringify(f)).toString('base64url')

/** Trades the code a provider sent back for its ID token. */
export async function exchangeCode(url: string, o: { clientId: string, clientSecret: string, code: string, redirectUri: string, verifier: string }) {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': `Basic ${Buffer.from(`${o.clientId}:${o.clientSecret}`).toString('base64')}`,
      'Accept': 'application/json'
    },
    body: new URLSearchParams({ grant_type: 'authorization_code', code: o.code, redirect_uri: o.redirectUri, client_id: o.clientId, code_verifier: o.verifier }),
    signal: AbortSignal.timeout(15_000)
  })
  const body = await res.json().catch(() => ({})) as { id_token?: string, error?: string, error_description?: string }
  if (!res.ok || !body.id_token) throw new Error(`token exchange: ${res.status} ${body.error ?? ''} ${body.error_description ?? ''}`.trim())
  return body.id_token
}

const jwksCache = new Map<string, JWTVerifyGetKey>()
/** A provider's signing keys, fetched once and refetched when a token names an unknown key. */
export function signingKeys(url: string) {
  let k = jwksCache.get(url)
  if (!k) jwksCache.set(url, k = createRemoteJWKSet(new URL(url), { cacheMaxAge: 60 * 60_000, cooldownDuration: 30_000 }))
  return k
}
