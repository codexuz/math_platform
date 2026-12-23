/**
 * Signing someone in, the same for every way in (phone + bot code, Telegram's login widget and its
 * redirect flow): the session carries whether they still owe the onboarding questions, and a new
 * account is sent to /onboarding before anything else.
 */
import type { H3Event } from 'h3'
import { eq } from 'drizzle-orm'

type SignedIn = { id: number, name: string, role: 'student' | 'parent' | 'teacher' | 'admin', onboardedAt: Date | null }

/** Admins never get the student's onboarding questions. */
export const needsOnboarding = (u: Pick<SignedIn, 'role' | 'onboardedAt'>) => !u.onboardedAt && u.role !== 'admin'

/**
 * Starts the session and says where to go: onboarding first for a new account, an admin to /admin.
 * `proven`: with the phone or Telegram just now, which only the parent has, so the parents' page opens
 * without its PIN.
 */
export async function signIn(event: H3Event, u: SignedIn, next = '/app', proven = true) {
  const onboarded = !needsOnboarding(u)
  await setUserSession(event, { user: { id: u.id, name: u.name, role: u.role, onboarded }, loggedInAt: Date.now(), secure: { parentUntil: proven ? parentCloses() : 0 } })
  // Signing in for the app: it asks the onboarding questions itself.
  if (next.startsWith('/api/app/')) return next
  if (!onboarded) return next === '/app' ? '/onboarding' : `/onboarding?next=${encodeURIComponent(next)}`
  return u.role === 'admin' && next === '/app' ? '/admin' : next
}

/** Makes an account named in ADMIN_TELEGRAM an admin (the first admin of a new install). */
export async function promoteEnvAdmin<U extends { id: number, role: string }>(u: U, tg: { id: number | null, username: string | null }): Promise<U> {
  if (u.role === 'admin' || !envAdminMatch(process.env.ADMIN_TELEGRAM, tg)) return u
  await useDb().update(schema.users).set({ role: 'admin' }).where(eq(schema.users.id, u.id))
  console.info(`[telegram] ADMIN_TELEGRAM: account ${u.id} is now an admin`)
  return { ...u, role: 'admin' } as U
}

/** A new student account and its goal; it answers the onboarding questions next. */
export async function createStudent(event: H3Event, values: { name: string, phone: string | null, telegramSub?: string | null, telegramId: number | null, telegramUsername: string | null }) {
  const lang = getCookie(event, 'lang')
  const locale = lang === 'ru' || lang === 'en' ? lang : 'uz'
  return useDb().transaction(async (tx) => {
    const [u] = await tx.insert(schema.users).values({ ...values, name: values.name.slice(0, 60), passwordHash: null, locale, onboardedAt: null }).returning()
    return u!
  })
}
