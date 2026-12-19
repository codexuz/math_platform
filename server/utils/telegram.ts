/**
 * Telegram Login settings: the bot's Client ID and Client Secret from @BotFather (admin → Sign-in,
 * the secret stored encrypted; TELEGRAM_CLIENT_ID and TELEGRAM_CLIENT_SECRET are used when nothing
 * is saved there). The login widget (oauth.telegram.org/js/telegram-login.js) needs only the
 * Client ID; the redirect flow, kept as a fallback, needs the secret too. It is on as soon as it
 * has a Client ID, so the first admin (ADMIN_TELEGRAM) can sign in; the admin can switch it off.
 * The bot token (also stored encrypted) is for the other way in: a phone number and a one-time code
 * the bot sends (server/utils/otp.ts).
 */
import { createHash } from 'node:crypto'
import type { H3Event } from 'h3'

export interface TelegramSettings {
  enabled: boolean
  clientId?: string
  clientSecret?: Sealed
  /** Ask for the phone number too: it signs in to the account that already has that number. */
  requestPhone: boolean
  /** The bot that sends login codes (phone + code sign-in): its token, its @username, its webhook. */
  botToken?: Sealed
  botUsername?: string
  botWebhook?: string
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

/** The bot that sends login codes, or null until it has a token (TELEGRAM_BOT_TOKEN when none is saved). */
export async function telegramBot(): Promise<{ token: string, username: string } | null> {
  const s = await telegramSettings()
  const token = unseal(s.botToken) || process.env.TELEGRAM_BOT_TOKEN || ''
  if (!/^\d+:[\w-]{20,}$/.test(token)) return null
  return { token, username: s.botUsername || process.env.TELEGRAM_BOT_USERNAME || '' }
}

/** The Bot API; TELEGRAM_BOT_API_URL points it at a stand-in server for tests (ignored in production). */
const botApiBase = () => (import.meta.dev && process.env.TELEGRAM_BOT_API_URL) || 'https://api.telegram.org'

/** Calls a Bot API method; throws with Telegram's description when it says no. */
export async function botApi<T = unknown>(token: string, method: string, body: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch(`${botApiBase()}/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000)
  })
  const out = await res.json().catch(() => ({})) as { ok?: boolean, result?: T, description?: string }
  if (!out.ok) throw new Error(out.description || `Telegram answered ${res.status}`)
  return out.result as T
}

/** The secret Telegram sends with every webhook call, so nobody else can post updates. */
export const botWebhookSecret = (token: string) => createHash('sha256').update(`webhook:${token}`).digest('hex').slice(0, 48)

/** Where Telegram sends the bot's messages. */
export function botWebhookUrl(event?: H3Event) {
  const site = useRuntimeConfig(event).public.siteUrl as string
  return `${site.replace(/\/$/, '')}/api/auth/telegram/bot`
}

/** Checks a bot token with Telegram and points the bot's webhook here; answers what to store. */
export async function connectBot(token: string, event?: H3Event) {
  let me: { username?: string }
  try {
    me = await botApi<{ username?: string }>(token, 'getMe')
  } catch (e) {
    throw createError({ statusCode: 400, statusMessage: `Telegram did not accept this bot token: ${(e as Error).message}` })
  }
  const url = botWebhookUrl(event)
  try {
    await botApi(token, 'setWebhook', { url, secret_token: botWebhookSecret(token), allowed_updates: ['message'], drop_pending_updates: true })
  } catch (e) {
    throw createError({ statusCode: 400, statusMessage: `Telegram could not reach ${url}: ${(e as Error).message}. The site must be public over HTTPS.` })
  }
  return { botUsername: me.username, botWebhook: url }
}
