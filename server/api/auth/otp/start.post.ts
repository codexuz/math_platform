import { z } from 'zod'
import { eq } from 'drizzle-orm'

const Body = z.object({ phone: z.string().max(30) })

/**
 * Step one of phone sign-in. When the bot knows the number (its owner shared it before), the bot
 * sends a code to that chat now. Otherwise the page gets the bot's link: Start, share the number,
 * and the bot answers with the code.
 */
export default defineEventHandler(async (event) => {
  const body = await readValid(event, Body)
  const phone = normalizePhone(body.phone)
  if (!phone) throw createError({ statusCode: 400, statusMessage: 'phone' })
  limit(`otp-start:${clientIp(event)}`, 15, 15 * 60_000)
  limit(`otp-start:${phone}`, 5, 15 * 60_000)
  const bot = await telegramBot()
  if (!bot) throw createError({ statusCode: 409, statusMessage: 'off' })
  const link = bot.username ? `https://t.me/${bot.username}?start=login` : null
  const [contact] = await useDb().select().from(schema.telegramContacts).where(eq(schema.telegramContacts.phone, phone))
  // After too many wrong guesses the owner gets the next code by sharing the number with the bot again.
  if (contact && await mayGuess(phone)) {
    const code = await issueCode(phone)
    try {
      await botApi(bot.token, 'sendMessage', { chat_id: contact.chatId, ...codeMessage(getCookie(event, 'lang'), code, phone) })
      return { sent: true, link }
    } catch (e) {
      // Blocked or deleted the bot: they share the number again.
      console.warn('[otp] could not send a code:', (e as Error).message)
    }
  }
  return { sent: false, link }
})
