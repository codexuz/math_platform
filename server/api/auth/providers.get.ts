/** Which other ways to sign in are switched on, for the login and onboarding pages. */
export default defineEventHandler(async () => ({ telegram: !!(await telegramClient()) }))
