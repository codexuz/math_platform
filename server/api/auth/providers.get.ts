/**
 * The ways to sign in that are switched on, for the login and settings pages: a phone number and a
 * code from the bot (when it has a token), Telegram's login widget (it needs the bot's Client ID,
 * which is public) and, as a fallback, Telegram's redirect flow; and Google.
 */
export default defineEventHandler(async () => {
  const [client, widget, bot, google] = await Promise.all([telegramClient(), telegramWidget(), telegramBot(), googleClient()])
  return {
    phone: !!bot,
    telegram: !!client,
    telegramWidget: widget ? { clientId: widget.clientId, phone: widget.requestPhone } : null,
    google: !!google
  }
})
