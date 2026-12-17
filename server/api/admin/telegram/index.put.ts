import { z } from 'zod'

const Body = z.object({
  enabled: z.boolean(),
  clientId: z.string().trim().max(20).refine(v => !v || /^\d+$/.test(v), 'The Client ID is a number (the bot\'s id).'),
  /** A new secret; left out or empty keeps the saved one. */
  clientSecret: z.string().trim().max(300).optional(),
  clearSecret: z.boolean().optional(),
  requestPhone: z.boolean()
})

/** Saves the Telegram sign-in settings; the client secret is encrypted before it is stored. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const body = await readValid(event, Body)
  const old = await telegramSettings()
  const next: TelegramSettings = {
    enabled: body.enabled,
    clientId: body.clientId || undefined,
    clientSecret: body.clearSecret ? undefined : body.clientSecret ? seal(body.clientSecret) : old.clientSecret,
    requestPhone: body.requestPhone
  }
  if (next.enabled) {
    const id = next.clientId || process.env.TELEGRAM_CLIENT_ID
    const secret = next.clientSecret || process.env.TELEGRAM_CLIENT_SECRET
    if (!id || !secret) throw createError({ statusCode: 400, statusMessage: 'Enter the Client ID and Client Secret from @BotFather before switching Telegram sign-in on.' })
  }
  await setSetting('telegram', next, user.id)
  return { ok: true }
})
