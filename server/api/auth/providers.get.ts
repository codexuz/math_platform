/**
 * Which other ways to sign in are switched on, for the login, onboarding and settings pages:
 * Telegram's login widget (it needs the bot's Client ID, which is public) and, as a fallback, the
 * redirect flow.
 */
export default defineEventHandler(async () => {
  const [client, widget] = await Promise.all([telegramClient(), telegramWidget()])
  return {
    telegram: !!client,
    telegramWidget: widget ? { clientId: widget.clientId, phone: widget.requestPhone } : null
  }
})
