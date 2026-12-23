/**
 * The parents' PIN: four digits an account can put on its parents' page. Without one the page only asks
 * a sum. With one, the server refuses every change it guards until the PIN was entered; that lasts ten
 * minutes, or until the page is left. Signing in again with the phone or Telegram opens it too, which
 * is the way back for a parent who forgot the PIN.
 */
import type { H3Event } from 'h3'
import { and, eq, lt, or, sql } from 'drizzle-orm'

const PARENT_OPEN_MS = 10 * 60_000
/** When an open parents' page that opens now closes by itself. */
export const parentCloses = () => Date.now() + PARENT_OPEN_MS
export const PIN_TRIES = 5
const PIN_WAIT_MS = 15 * 60_000

const hashPin = (userId: number, pin: string) => hashCode(`parent:${userId}`, pin)

/** Until when the parents' page is open for this phone or browser (0: it is not). */
async function openUntil(event: H3Event) {
  if (await bearerAccount(event)) return (event.context as { appToken?: { parentUntil: Date | null } }).appToken?.parentUntil?.getTime() ?? 0
  return (await getUserSession(event)).secure?.parentUntil ?? 0
}

/** Opens the parents' page for ten minutes, or closes it. */
export async function setParentOpen(event: H3Event, open: boolean) {
  const until = open ? parentCloses() : 0
  if (await bearerAccount(event)) {
    const token = (event.context as { appToken?: { id: number } }).appToken!
    await useDb().update(schema.appTokens).set({ parentUntil: until ? new Date(until) : null }).where(eq(schema.appTokens.id, token.id))
  } else {
    await setUserSession(event, { secure: { parentUntil: until } })
  }
}

/** Whether the account has a PIN, and whether what it guards may be changed right now. */
export async function parentGate(event: H3Event, userId: number) {
  const [row] = await useDb().select({ id: schema.parentPins.userId }).from(schema.parentPins).where(eq(schema.parentPins.userId, userId))
  const until = await openUntil(event)
  return { pin: !!row, open: !row || until > Date.now(), until }
}

/** The account's owner, for what children must not change: 403 `pin` until the PIN was entered. */
export async function requireParent(event: H3Event) {
  const user = await requireAccount(event)
  if (!(await parentGate(event, user.id)).open) throw createError({ statusCode: 403, statusMessage: 'pin' })
  return user
}

export async function setPin(userId: number, pin: string) {
  const v = { pinHash: hashPin(userId, pin), tries: 0, triedAt: null }
  await useDb().insert(schema.parentPins).values({ userId, ...v }).onConflictDoUpdate({ target: schema.parentPins.userId, set: v })
}

/**
 * Whether the PIN is right; `wait` after five wrong ones, for a quarter of an hour. The try is counted
 * before it is compared, in one statement, so tries sent at the same moment cannot share one.
 */
export async function checkPin(userId: number, pin: string): Promise<'right' | 'wrong' | 'wait'> {
  const p = schema.parentPins
  const since = new Date(Date.now() - PIN_WAIT_MS)
  const [row] = await useDb().update(p)
    .set({ tries: sql`case when ${p.triedAt} < ${since.toISOString()}::timestamptz then 1 else ${p.tries} + 1 end`, triedAt: new Date() })
    .where(and(eq(p.userId, userId), or(lt(p.tries, PIN_TRIES), lt(p.triedAt, since)))).returning({ pinHash: p.pinHash })
  if (!row) return 'wait'
  if (row.pinHash !== hashPin(userId, pin)) return 'wrong'
  await useDb().update(p).set({ tries: 0, triedAt: null }).where(eq(p.userId, userId))
  return 'right'
}
