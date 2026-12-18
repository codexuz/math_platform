import { isNotNull, sql } from 'drizzle-orm'

/** Telegram sign-in settings (the secret only as …abcd) and how many accounts use it. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const s = await telegramSettings()
  const secret = s.clientSecret ? unseal(s.clientSecret) : null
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
    linked: n
  }
})
