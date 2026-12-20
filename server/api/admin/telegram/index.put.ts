import { z } from 'zod'

const Body = z.object({
  enabled: z.boolean(),
  clientId: z.string().trim().max(20).refine(v => !v || /^\d+$/.test(v), 'The Client ID is a number (the bot\'s id).'),
  /** A new secret; left out or empty keeps the saved one. */
  clientSecret: z.string().trim().max(300).optional(),
  clearSecret: z.boolean().optional(),
  requestPhone: z.boolean(),
  /** A new bot token for phone sign-in codes; left out keeps the saved one. */
  botToken: z.string().trim().max(100).refine(v => !v || /^\d+:[\w-]{20,}$/.test(v), 'That does not look like a bot token from @BotFather (123456:ABC…).').optional(),
  clearBot: z.boolean().optional()
})

/**
 * Saves the Telegram sign-in settings; secrets are encrypted before they are stored. A new bot token
 * is checked with Telegram and its webhook pointed at this site.
 */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const body = await readValid(event, Body)
  const old = await telegramSettings()
  const next: TelegramSettings = {
    enabled: body.enabled,
    clientId: body.clientId || undefined,
    clientSecret: body.clearSecret ? undefined : body.clientSecret ? seal(body.clientSecret) : old.clientSecret,
    requestPhone: body.requestPhone,
    botToken: body.clearBot ? undefined : old.botToken,
    botUsername: body.clearBot ? undefined : old.botUsername,
    botWebhook: body.clearBot ? undefined : old.botWebhook
  }
  if (body.botToken) Object.assign(next, { botToken: seal(body.botToken), ...await connectBot(body.botToken, event) })
  if (next.enabled && !(next.clientId || process.env.TELEGRAM_CLIENT_ID)) {
    throw createError({ statusCode: 400, statusMessage: 'Enter the Client ID from @BotFather before switching Telegram sign-in on.' })
  }
  await setSetting('telegram', next, user.id)
  return { ok: true }
})
