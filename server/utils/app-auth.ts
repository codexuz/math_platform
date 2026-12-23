/**
 * The mobile app signs in with the same ways as the site (phone + bot code, Telegram) but keeps a
 * bearer token instead of the session cookie. `requireUser` and `sessionUser` accept either.
 *
 * Telegram's sign-in runs in the phone's browser: the app opens /api/app/telegram, the browser
 * signs in with the cookie as usual and lands on /api/app/handoff, which sends the browser back to
 * the app with a one-time code; the app trades it for a token. The other way round, the app opens
 * pages it does not draw itself (the lesson player, a test) in a web view through /api/app/web
 * with a one-time code, which starts a cookie session inside that web view.
 */
import { createHash, randomBytes } from 'node:crypto'
import type { H3Event } from 'h3'
import { and, eq, gt, lt } from 'drizzle-orm'

export interface SessionUser { id: number, name: string, role: 'student' | 'parent' | 'teacher' | 'admin', onboarded?: boolean }
/** What the website's cookie holds: the account, and the child it is playing as. */
export type WebUser = SessionUser & { profile?: number }

const sha = (v: string) => createHash('sha256').update(v).digest('hex')
const TOKEN_IDLE_MS = 90 * 24 * 3600_000
const HANDOFF_MS = 2 * 60_000

/** Where the app may be sent back to: its own scheme (and the one of builds before the new name), or Expo Go's while developing. */
export function appRedirectAllowed(url: unknown): url is string {
  if (typeof url !== 'string' || url.length > 300) return false
  if (/^(?:botalogim|mathmee):\/\/[\w\-./]*$/.test(url)) return true
  return !!import.meta.dev && /^exps?:\/\/[\w\-.:/]+$/.test(url)
}

/** A new token for the app; only its hash is kept. `parentUntil`: how long the parents' page is open without its PIN. */
export async function createAppToken(userId: number, device?: string | null, parentUntil: Date | null = null) {
  const token = `mm_${randomBytes(32).toString('base64url')}`
  await useDb().insert(schema.appTokens).values({ userId, tokenHash: sha(token), device: device?.slice(0, 80) || null, parentUntil })
  return token
}

export async function revokeAppToken(event: H3Event) {
  const token = bearer(event)
  if (token) await useDb().delete(schema.appTokens).where(eq(schema.appTokens.tokenHash, sha(token)))
}

const bearer = (event: H3Event) => {
  const h = getHeader(event, 'authorization')
  const m = h && /^Bearer (mm_[\w-]{20,})$/.exec(h)
  return m ? m[1]! : null
}

/** The account behind the request's bearer token (null when there is none or it is not valid). */
export async function bearerAccount(event: H3Event): Promise<SessionUser | null> {
  const ctx = event.context as { appUser?: SessionUser | null, appToken?: { id: number, parentUntil: Date | null } }
  if (ctx.appUser !== undefined) return ctx.appUser
  const token = bearer(event)
  if (!token) return (ctx.appUser = null)
  const db = useDb()
  const [row] = await db.select({ id: schema.appTokens.id, lastUsedAt: schema.appTokens.lastUsedAt, parentUntil: schema.appTokens.parentUntil, user: schema.users })
    .from(schema.appTokens).innerJoin(schema.users, eq(schema.users.id, schema.appTokens.userId))
    .where(eq(schema.appTokens.tokenHash, sha(token)))
  if (!row || Date.now() - row.lastUsedAt.getTime() > TOKEN_IDLE_MS) return (ctx.appUser = null)
  // Touch at most hourly.
  if (Date.now() - row.lastUsedAt.getTime() > 3600_000) await db.update(schema.appTokens).set({ lastUsedAt: new Date() }).where(eq(schema.appTokens.id, row.id))
  const u = row.user
  ctx.appToken = { id: row.id, parentUntil: row.parentUntil }
  return (ctx.appUser = { id: u.id, name: u.name, role: u.role, onboarded: !needsOnboarding(u) })
}

/**
 * Who the app is playing as: the account, or one of its children when `X-Profile` names one. A
 * profile that is not (or no longer) the account's own is refused, never swapped for the parent.
 */
export async function bearerUser(event: H3Event): Promise<SessionUser | null> {
  const account = await bearerAccount(event)
  const profile = getHeader(event, 'x-profile')
  if (!account || !profile || Number(profile) === account.id) return account
  const child = /^\d{1,9}$/.test(profile) ? await childOf(event, account.id, Number(profile)) : null
  if (!child) throw createError({ statusCode: 403, statusMessage: 'profile' })
  return child
}

/** A child of the account as the one playing; null when it is not (or no longer) the account's. */
async function childOf(event: H3Event, accountId: number, id: number): Promise<SessionUser | null> {
  const ctx = event.context as { child?: SessionUser | null }
  if (ctx.child !== undefined) return ctx.child
  const [u] = await useDb().select().from(schema.users).where(and(eq(schema.users.id, id), eq(schema.users.parentId, accountId)))
  return (ctx.child = u ? { id: u.id, name: u.name, role: 'student', onboarded: true } : null)
}

/** Who the website is playing as: the signed-in account, or the child it switched to. A child deleted since gives the account back. */
export async function webPlayer(event: H3Event, account: WebUser): Promise<SessionUser> {
  return (account.profile ? await childOf(event, account.id, account.profile) : null) ?? account
}

/** Whoever is signed in, by app token or session cookie; null for a visitor. */
export async function sessionUser(event: H3Event): Promise<SessionUser | null> {
  if (bearer(event)) return bearerUser(event)
  const s = await getUserSession(event).catch(() => null)
  return s?.user ? webPlayer(event, s.user as WebUser) : null
}

/** Plays on the website as a child of the account, or as the account itself. */
export async function playAs(event: H3Event, id: number) {
  const session = await getUserSession(event)
  const user = session.user as WebUser | undefined
  if (!user) return
  const { profile: _, ...account } = user
  // Handed to a child: the parents' page asks for its PIN again.
  const secure = id === user.id ? session.secure : { ...session.secure, parentUntil: 0 }
  await replaceUserSession(event, { ...session, secure, user: id === user.id ? account : { ...account, profile: id } } as Parameters<typeof replaceUserSession>[1])
}

/** A one-time code standing for the user, for 2 minutes. */
export async function createHandoff(userId: number, purpose: 'token' | 'web', parentUntil?: number) {
  const code = randomBytes(24).toString('base64url')
  const db = useDb()
  await db.delete(schema.appHandoffs).where(lt(schema.appHandoffs.expiresAt, new Date()))
  await db.insert(schema.appHandoffs).values({ codeHash: sha(code), userId, purpose, parentUntil: parentUntil ? new Date(parentUntil) : null, expiresAt: new Date(Date.now() + HANDOFF_MS) })
  return code
}

/** Uses up a code; the user it stood for (and how long their parents' page is open), or null. */
export async function takeHandoff(code: unknown, purpose: 'token' | 'web') {
  if (typeof code !== 'string' || code.length > 100) return null
  const [row] = await useDb().delete(schema.appHandoffs)
    .where(and(eq(schema.appHandoffs.codeHash, sha(code)), eq(schema.appHandoffs.purpose, purpose), gt(schema.appHandoffs.expiresAt, new Date())))
    .returning()
  if (!row) return null
  const [u] = await useDb().select().from(schema.users).where(eq(schema.users.id, row.userId))
  return u ? { user: u, parentUntil: row.parentUntil } : null
}

/** Where the app's Telegram sign-in returns to, kept while the browser is with Telegram. */
export const APP_REDIRECT_COOKIE = 'mm_app_back'
