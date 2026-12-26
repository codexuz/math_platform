/**
 * Google sign-in: the Client ID and Client secret of a “Web application” client from Google Cloud
 * Console (admin → Sign-in, the secret stored encrypted; GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET
 * are used when nothing is saved there). It is on as soon as it has both; the admin can switch it
 * off. What happens once Google has vouched for an account is at the end.
 */
import type { H3Event } from 'h3'
import { eq } from 'drizzle-orm'

export interface GoogleSettings { enabled: boolean, clientId?: string, clientSecret?: Sealed }
export const googleSettings = () => getSetting<GoogleSettings>('google', { enabled: true })

/** The configured client, or null when Google sign-in is off or incomplete. */
export async function googleClient(): Promise<{ clientId: string, clientSecret: string } | null> {
  const s = await googleSettings()
  const clientId = s.clientId || process.env.GOOGLE_CLIENT_ID || ''
  const clientSecret = unseal(s.clientSecret) || process.env.GOOGLE_CLIENT_SECRET || ''
  return s.enabled && isGoogleClientId(clientId) && clientSecret ? { clientId, clientSecret } : null
}

/** GOOGLE_OAUTH_URL points these at a stand-in server for tests; it is ignored in production builds. */
export const googleEndpointsFor = () => googleEndpoints((import.meta.dev && process.env.GOOGLE_OAUTH_URL) || undefined)

/** The address to register as an “Authorized redirect URI”. */
export function googleRedirectUri(event?: H3Event) {
  const site = useRuntimeConfig(event).public.siteUrl as string
  return `${site.replace(/\/$/, '')}/api/auth/google/callback`
}

export const GOOGLE_FLOW_COOKIE = 'google_flow'

/**
 * Links the Google account to the signed-in account, or signs in to the account that has it, or
 * makes a new student account, which answers the onboarding questions next. Accounts are never
 * matched by e-mail: someone with a phone or Telegram account links Google in their profile.
 */
export async function googleSignIn(event: H3Event, g: GoogleProfile, o: { mode: 'login' | 'link', next: string }): Promise<{ ok: true, to: string } | { ok: false, code: 'expired' | 'taken' }> {
  const db = useDb()
  const set = { googleSub: g.sub, googleEmail: g.email }
  const [owner] = await db.select().from(schema.users).where(eq(schema.users.googleSub, g.sub))

  if (o.mode === 'link') {
    const { user } = await getUserSession(event)
    if (!user) return { ok: false, code: 'expired' }
    if (owner && owner.id !== user.id) return { ok: false, code: 'taken' }
    await db.update(schema.users).set(set).where(eq(schema.users.id, user.id))
    return { ok: true, to: o.next }
  }

  if (owner && owner.googleEmail !== g.email) await db.update(schema.users).set(set).where(eq(schema.users.id, owner.id))
  return { ok: true, to: await signIn(event, owner ?? await createStudent(event, { name: g.name, phone: null, ...set }), o.next) }
}
