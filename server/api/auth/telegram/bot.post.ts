interface TgUser { id: number, first_name?: string, last_name?: string, username?: string, language_code?: string }
interface Update { message?: { chat: { id: number, type: string }, from?: TgUser, text?: string, contact?: { phone_number: string, user_id?: number, first_name?: string, last_name?: string } } }

/**
 * The login bot's webhook (set from admin → Sign-in). Any message gets a button to share the phone
 * number; a shared number (the sender's own, from Uzbekistan) is remembered for this chat and
 * answered with a login code for it. Replies go back in the webhook's answer, so no call is made.
 */
export default defineEventHandler(async (event) => {
  const bot = await telegramBot()
  if (!bot || getHeader(event, 'x-telegram-bot-api-secret-token') !== botWebhookSecret(bot.token)) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }
  const update = await readBody<Update>(event).catch(() => ({} as Update))
  const msg = update.message
  if (!msg?.from || msg.chat.type !== 'private') return { ok: true }
  // Over the limit the update is dropped quietly: an error would make Telegram send it again.
  try {
    limit(`bot:${msg.from.id}`, 20, 15 * 60_000)
  } catch {
    return { ok: true }
  }
  const text = botText(msg.from.language_code)
  const reply = (body: Record<string, unknown>) => ({ method: 'sendMessage', chat_id: msg.chat.id, parse_mode: 'HTML', ...body })
  const askContact = (t: string) => reply({ text: t, reply_markup: { keyboard: [[{ text: text.button, request_contact: true }]], resize_keyboard: true, one_time_keyboard: true } })

  const c = msg.contact
  if (!c) return askContact(text.ask)
  if (c.user_id !== msg.from.id) return askContact(text.notYours)
  const phone = normalizePhone(c.phone_number.startsWith('+') || c.phone_number.startsWith('998') ? c.phone_number : `+${c.phone_number}`)
  if (!phone || !c.phone_number.replace(/\D/g, '').startsWith('998')) return askContact(text.notUz)

  const name = [msg.from.first_name, msg.from.last_name].filter(Boolean).join(' ').trim() || (msg.from.username ? `@${msg.from.username}` : 'Telegram')
  const row = { chatId: msg.chat.id, telegramId: msg.from.id, name: name.slice(0, 60), username: msg.from.username ?? null, updatedAt: new Date() }
  const db = useDb()
  // A number belongs to one chat: the latest Telegram account that proved it.
  await db.insert(schema.telegramContacts).values({ phone, ...row }).onConflictDoUpdate({ target: schema.telegramContacts.phone, set: row })
  const code = await issueCode(phone, true)
  // The share-number keyboard folds away by itself once used; a message holds only one set of buttons.
  return reply(codeMessage(msg.from.language_code, code, phone))
})
