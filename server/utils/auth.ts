import { eq } from 'drizzle-orm'
import type { H3Event } from 'h3'

/** The signed-in student (or anyone signed in); 401 otherwise. */
export async function requireUser(event: H3Event): Promise<SessionUser> {
  const app = await bearerUser(event)
  if (app) return app
  if (getHeader(event, 'authorization')?.startsWith('Bearer ')) throw createError({ statusCode: 401, statusMessage: 'Signed out' })
  const { user } = await requireUserSession(event)
  return webPlayer(event, user as WebUser)
}

/**
 * The account that signed in, whichever child's profile is playing: for the account's own settings.
 * A child's own session is refused: the app starts one to show a child a lesson in its web view.
 */
export async function requireAccount(event: H3Event): Promise<SessionUser> {
  const app = await bearerAccount(event)
  if (!app && getHeader(event, 'authorization')?.startsWith('Bearer ')) throw createError({ statusCode: 401, statusMessage: 'Signed out' })
  const user = app ?? (await requireUserSession(event)).user as SessionUser
  if (await isChild(user.id)) throw createError({ statusCode: 403, statusMessage: 'child' })
  return user
}

/** Admins only. The role is read from the database, so a changed role counts at once. */
export async function requireAdmin(event: H3Event) {
  const user = await requireUser(event)
  const [row] = await useDb().select({ role: schema.users.role }).from(schema.users).where(eq(schema.users.id, user.id))
  if (row?.role !== 'admin') throw createError({ statusCode: 403, statusMessage: 'Admins only' })
  return user
}

const hits = new Map<string, { n: number, until: number }>()

/** A small in-memory limit: at most `max` tries per key within `windowMs`. */
export function limit(key: string, max: number, windowMs: number) {
  const now = Date.now()
  const h = hits.get(key)
  if (!h || h.until < now) {
    hits.set(key, { n: 1, until: now + windowMs })
    if (hits.size > 5000) for (const [k, v] of hits) if (v.until < now) hits.delete(k)
    return
  }
  h.n++
  if (h.n > max) throw createError({ statusCode: 429, statusMessage: 'rate_limited' })
}

/** The request body checked against a zod schema; 400 with the first problem otherwise. */
export async function readValid<T>(event: H3Event, schema: { safeParse: (v: unknown) => { success: true, data: T } | { success: false, error: { issues: { path: PropertyKey[], message: string }[] } } }): Promise<T> {
  const r = schema.safeParse(await readBody(event).catch(() => null))
  if (!r.success) {
    const i = r.error.issues[0]
    throw createError({ statusCode: 400, statusMessage: i ? `${i.path.join('.') || 'body'}: ${i.message}` : 'Bad request' })
  }
  return r.data
}

export function queryValid<T>(event: H3Event, schema: { safeParse: (v: unknown) => { success: true, data: T } | { success: false, error: { issues: { path: PropertyKey[], message: string }[] } } }): T {
  const r = schema.safeParse(getQuery(event))
  if (!r.success) throw createError({ statusCode: 400, statusMessage: r.error.issues[0]?.message ?? 'Bad query' })
  return r.data
}
