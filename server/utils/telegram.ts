/**
 * Telegram Login settings: the bot's Client ID and Client Secret from @BotFather (admin → Sign-in,
 * the secret stored encrypted; TELEGRAM_CLIENT_ID and TELEGRAM_CLIENT_SECRET are used when nothing
 * is saved there). The login widget (oauth.telegram.org/js/telegram-login.js) needs only the
 * Client ID; the redirect flow, kept as a fallback, needs the secret too. It is on as soon as it
 * has a Client ID, so the first admin (ADMIN_TELEGRAM) can sign in; the admin can switch it off.
 */
import type { H3Event } from 'h3'

export interface TelegramSettings {
  enabled: boolean
  clientId?: string
  clientSecret?: Sealed
  /** Ask for the phone number too: it signs in to the account that already has that number. */
  requestPhone: boolean
}
export const TELEGRAM_DEFAULTS: TelegramSettings = { enabled: true, requestPhone: true }
export const telegramSettings = () => getSetting<TelegramSettings>('telegram', TELEGRAM_DEFAULTS)

export interface TelegramClient { clientId: string, clientSecret: string, requestPhone: boolean }

/** The configured client, or null when Telegram sign-in is off or incomplete. */
export async function telegramClient(): Promise<TelegramClient | null> {
  const s = await telegramSettings()
  const clientId = s.clientId || process.env.TELEGRAM_CLIENT_ID || ''
  const clientSecret = unseal(s.clientSecret) || process.env.TELEGRAM_CLIENT_SECRET || ''
  if (!s.enabled || !/^\d{1,20}$/.test(clientId) || !clientSecret) return null
  return { clientId, clientSecret, requestPhone: s.requestPhone }
}

/** The login widget's settings, or null when Telegram sign-in is off or has no Client ID. */
export async function telegramWidget(): Promise<{ clientId: string, requestPhone: boolean } | null> {
  const s = await telegramSettings()
  const clientId = s.clientId || process.env.TELEGRAM_CLIENT_ID || ''
  if (!s.enabled || !/^\d{1,20}$/.test(clientId)) return null
  return { clientId, requestPhone: s.requestPhone }
}

/** The widget's nonce waits in this cookie until its ID token comes back. */
export const TG_NONCE_COOKIE = 'tg_nonce'

/**
 * Telegram's endpoints. TELEGRAM_OAUTH_URL points them at a stand-in server for tests; it is
 * ignored in production builds.
 */
export function telegramEndpointsFor() {
  const base = !import.meta.dev ? undefined : process.env.TELEGRAM_OAUTH_URL
  return telegramEndpoints(base || undefined)
}

/** The callback address to register in @BotFather → Login Widget → Allowed URLs. */
export function telegramRedirectUri(event?: H3Event) {
  const site = useRuntimeConfig(event).public.siteUrl as string
  return `${site.replace(/\/$/, '')}/api/auth/telegram/callback`
}

export const TG_FLOW_COOKIE = 'tg_flow'
/** Onboarding answers saved by the browser before it goes to Telegram, used for a new account. */
export const ONB_COOKIE = 'onb'
