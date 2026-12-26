/**
 * The mobile app signs in with the same ways as the site (phone + bot code, Telegram, Google; on iPhones phone + password) but keeps a
 * bearer token instead of the session cookie. `requireUser` and `sessionUser` accept either.
 *
 * Telegram's and Google's sign-in run in the phone's browser: the app opens /api/app/telegram or
 * /api/app/google, the browser
 * signs in with the cookie as usual and lands on /api/app/handoff, which sends the browser back to
 * the app with a one-time code; the app trades it for a token. The other way round, the app opens
 * pages it does not draw itself (the lesson player, a test) in a web view through /api/app/web
 * with a one-time code, which starts a cookie session inside that web view.
 */
import { createHash, randomBytes } from 'node:crypto'
import type { H3Event } from 'h3'
import { and, eq, gt, lt, ne } from 'drizzle-orm'

export interface SessionUser { id: number, name: string, role: 'student' | 'teacher' | 'admin', onboarded?: boolean }

const sha = (v: string) => createHash('sha256').update(v).digest('hex')
const TOKEN_IDLE_MS = 90 * 24 * 3600_000
const HANDOFF_MS = 2 * 60_000

/** Where the app may be sent back to: its own scheme (and the one of builds before the new name), or Expo Go's while developing. */
export function appRedirectAllowed(url: unknown): url is string {
  if (typeof url !== 'string' || url.length > 300) return false
  if (/^(?:botalogim|mathmee):\/\/[\w\-./]*$/.test(url)) return true
  return !!import.meta.dev && /^exps?:\/\/[\w\-.:/]+$/.test(url)
}

/** A new token for the app; only its hash is kept. */
export async function createAppToken(userId: number, device?: string | null) {
  const token = `mm_${randomBytes(32).toString('base64url')}`
  await useDb().insert(schema.appTokens).values({ userId, tokenHash: sha(token), device: device?.slice(0, 80) || null })
  return token
}

export async function revokeAppToken(event: H3Event) {
  const token = bearer(event)
  if (token) await useDb().delete(schema.appTokens).where(eq(schema.appTokens.tokenHash, sha(token)))
}

/** Signs the account out of its apps, but not the one asking. */
export async function revokeOtherAppTokens(event: H3Event, userId: number) {
  const t = schema.appTokens
  const token = bearer(event)
  await useDb().delete(t).where(and(eq(t.userId, userId), token ? ne(t.tokenHash, sha(token)) : undefined))
}

const bearer = (event: H3Event) => {
  const h = getHeader(event, 'authorization')
  const m = h && /^Bearer (mm_[\w-]{20,})$/.exec(h)
  return m ? m[1]! : null
}

/** The account behind the request's bearer token (null when there is none or it is not valid). */
export async function bearerUser(event: H3Event): Promise<SessionUser | null> {
  const ctx = event.context as { appUser?: SessionUser | null }
  if (ctx.appUser !== undefined) return ctx.appUser
  const token = bearer(event)
  if (!token) return (ctx.appUser = null)
  const db = useDb()
  const [row] = await db.select({ id: schema.appTokens.id, lastUsedAt: schema.appTokens.lastUsedAt, user: schema.users })
    .from(schema.appTokens).innerJoin(schema.users, eq(schema.users.id, schema.appTokens.userId))
    .where(eq(schema.appTokens.tokenHash, sha(token)))
  if (!row || Date.now() - row.lastUsedAt.getTime() > TOKEN_IDLE_MS) return (ctx.appUser = null)
  // Touch at most hourly.
  if (Date.now() - row.lastUsedAt.getTime() > 3600_000) await db.update(schema.appTokens).set({ lastUsedAt: new Date() }).where(eq(schema.appTokens.id, row.id))
  const u = row.user
  return (ctx.appUser = { id: u.id, name: u.name, role: u.role, onboarded: !needsOnboarding(u) })
}

/** Whoever is signed in, by app token or session cookie; null for a visitor. */
export async function sessionUser(event: H3Event): Promise<SessionUser | null> {
  if (bearer(event)) return bearerUser(event)
  const s = await getUserSession(event).catch(() => null)
  return (s?.user as SessionUser | undefined) ?? null
}

/** A one-time code standing for the user, for 2 minutes. */
export async function createHandoff(userId: number, purpose: 'token' | 'web') {
  const code = randomBytes(24).toString('base64url')
  const db = useDb()
  await db.delete(schema.appHandoffs).where(lt(schema.appHandoffs.expiresAt, new Date()))
  await db.insert(schema.appHandoffs).values({ codeHash: sha(code), userId, purpose, expiresAt: new Date(Date.now() + HANDOFF_MS) })
  return code
}

/** Uses up a code; the user it stood for, or null. */
export async function takeHandoff(code: unknown, purpose: 'token' | 'web') {
  if (typeof code !== 'string' || code.length > 100) return null
  const [row] = await useDb().delete(schema.appHandoffs)
    .where(and(eq(schema.appHandoffs.codeHash, sha(code)), eq(schema.appHandoffs.purpose, purpose), gt(schema.appHandoffs.expiresAt, new Date())))
    .returning()
  if (!row) return null
  const [u] = await useDb().select().from(schema.users).where(eq(schema.users.id, row.userId))
  return u ?? null
}

/** Where the app's sign-in returns to, kept while the browser is with Telegram or Google. */
export const APP_REDIRECT_COOKIE = 'mm_app_back'
