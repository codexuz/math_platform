import { eq } from 'drizzle-orm'

/** Unlinks Telegram's login, if the account can still sign in with its phone number (and a bot code). */
export default defineEventHandler(async (event) => {
  const session = await requireAccount(event)
  const db = useDb()
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, session.id))
  if (!u) throw createError({ statusCode: 401, statusMessage: 'Signed out' })
  if (!u.phone) throw createError({ statusCode: 400, statusMessage: 'need_phone' })
  await db.update(schema.users).set({ telegramSub: null, telegramId: null, telegramUsername: null }).where(eq(schema.users.id, u.id))
  return { ok: true }
})
