import { isNotNull, sql } from 'drizzle-orm'

/** Telegram sign-in settings (secrets only as …abcd), the login bot, and how many accounts use Telegram. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const s = await telegramSettings()
  const secret = s.clientSecret ? unseal(s.clientSecret) : null
  const bot = await telegramBot()
  const [{ n } = { n: 0 }] = await useDb().select({ n: sql<number>`count(*)::int` }).from(schema.users).where(isNotNull(schema.users.telegramSub))
  return {
    enabled: s.enabled,
    clientId: s.clientId ?? '',
    secret: { hasKey: !!s.clientSecret, hint: s.clientSecret?.hint ?? null, readable: s.clientSecret ? secret !== null : null },
    requestPhone: s.requestPhone,
    env: { clientId: !!process.env.TELEGRAM_CLIENT_ID, clientSecret: !!process.env.TELEGRAM_CLIENT_SECRET },
    redirectUri: telegramRedirectUri(event),
    origin: new URL(telegramRedirectUri(event)).origin,
    /** The widget works with the Client ID alone; the redirect fallback also needs the secret. */
    active: !!(await telegramWidget()),
    redirectActive: !!(await telegramClient()),
    linked: n,
    /** The bot that sends phone sign-in codes. */
    bot: {
      hasToken: !!s.botToken,
      hint: s.botToken?.hint ?? null,
      envToken: !!process.env.TELEGRAM_BOT_TOKEN,
      username: bot?.username || null,
      active: !!bot,
      webhook: s.botWebhook ?? null,
      webhookUrl: botWebhookUrl(event)
    }
  }
})
