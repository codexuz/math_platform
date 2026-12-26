/**
 * Telegram Login over OpenID Connect (https://core.telegram.org/bots/telegram-login): the
 * authorization code flow with PKCE. Pure helpers, free of Nuxt so tests can import them.
 */
import { jwtVerify, type JWTVerifyGetKey } from 'jose'
import { pkceChallenge } from './oauth-kit'

export const TELEGRAM_ISSUER = 'https://oauth.telegram.org'
/** Algorithms Telegram signs with that carry profile claims (EdDSA and ES256K allow only `openid`). */
export const TELEGRAM_ALGS = ['RS256', 'ES256', 'EdDSA']

export interface TelegramEndpoints { issuer: string, auth: string, token: string, jwks: string }
export const telegramEndpoints = (base = TELEGRAM_ISSUER): TelegramEndpoints => ({
  issuer: TELEGRAM_ISSUER,
  auth: `${base}/auth`,
  token: `${base}/token`,
  jwks: `${base}/.well-known/jwks.json`
})

export interface AuthUrlInput { clientId: string, redirectUri: string, state: string, verifier: string, nonce: string, phone: boolean, lang?: string }
export function telegramAuthUrl(ep: TelegramEndpoints, i: AuthUrlInput) {
  const u = new URL(ep.auth)
  u.search = new URLSearchParams({
    client_id: i.clientId,
    redirect_uri: i.redirectUri,
    response_type: 'code',
    scope: i.phone ? 'openid profile phone' : 'openid profile',
    state: i.state,
    nonce: i.nonce,
    code_challenge: pkceChallenge(i.verifier),
    code_challenge_method: 'S256',
    ...(i.lang ? { lang: i.lang } : {})
  }).toString()
  return u.toString()
}

export interface TelegramProfile {
  sub: string
  id: number | null
  name: string
  username: string | null
  /** +998… when the user shared a number from Uzbekistan; other countries are not used for sign-in. */
  phone: string | null
}

/** The account in a verified ID token's claims. */
export function telegramProfile(c: Record<string, unknown>): TelegramProfile {
  const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null)
  const username = str(c.preferred_username)?.replace(/^@/, '').slice(0, 64) ?? null
  const full = str(c.name) ?? ([str(c.given_name), str(c.family_name)].filter(Boolean).join(' ') || null)
  const digits = typeof c.phone_number === 'string' ? c.phone_number.replace(/\D/g, '') : ''
  const verified = c.phone_number_verified !== false
  const phone = verified && /^998\d{9}$/.test(digits) ? `+${digits}` : null
  const id = typeof c.id === 'number' && Number.isSafeInteger(c.id) ? c.id : (typeof c.id === 'string' && /^\d{1,15}$/.test(c.id) ? Number(c.id) : null)
  return { sub: String(c.sub), id, name: (full ?? (username ? `@${username}` : 'Telegram')).slice(0, 60), username, phone }
}

/**
 * Whether a Telegram account is named in ADMIN_TELEGRAM: a comma- or space-separated list of
 * numeric Telegram ids or usernames (with or without @). Ids are safer: a username can be given up
 * and taken by someone else.
 */
export function envAdminMatch(list: string | undefined, tg: { id: number | null, username: string | null }) {
  const names = (list ?? '').split(/[\s,]+/).map(s => s.replace(/^@/, '').toLowerCase()).filter(Boolean)
  if (!names.length) return false
  if (tg.id !== null && names.includes(String(tg.id))) return true
  return !!tg.username && names.includes(tg.username.toLowerCase())
}

/**
 * Checks an ID token as Telegram's guide says: signed with one of Telegram's published keys,
 * issued by oauth.telegram.org for this bot, not expired; and, when it carries one, our nonce.
 */
export async function verifyTelegramIdToken(token: string, o: { clientId: string, keys: JWTVerifyGetKey, nonce?: string, issuer?: string }) {
  const { payload } = await jwtVerify(token, o.keys, {
    issuer: o.issuer ?? TELEGRAM_ISSUER,
    audience: o.clientId,
    algorithms: TELEGRAM_ALGS,
    clockTolerance: 60,
    requiredClaims: ['sub', 'exp', 'iat']
  })
  if (o.nonce && payload.nonce !== undefined && payload.nonce !== o.nonce) throw new Error('nonce mismatch')
  return payload as Record<string, unknown>
}
