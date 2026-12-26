import { eq } from 'drizzle-orm'

/** Unlinks Telegram's login, if the account has another way to sign in: its phone number (and a bot code) or Google. */
export default defineEventHandler(async (event) => {
  const session = await requireUser(event)
  const db = useDb()
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, session.id))
  if (!u) throw createError({ statusCode: 401, statusMessage: 'Signed out' })
  if (!u.phone && !u.googleSub) throw createError({ statusCode: 400, statusMessage: 'need_way' })
  await db.update(schema.users).set({ telegramSub: null, telegramId: null, telegramUsername: null }).where(eq(schema.users.id, u.id))
  return { ok: true }
})
