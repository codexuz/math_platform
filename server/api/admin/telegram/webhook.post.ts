/** Points the login bot's webhook at this site again (after the site's address changed, say). */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const bot = await telegramBot()
  if (!bot) throw createError({ statusCode: 400, statusMessage: 'Save the bot token first.' })
  const s = await telegramSettings()
  await setSetting('telegram', { ...s, ...await connectBot(bot.token, event) }, user.id)
  return { ok: true }
})
