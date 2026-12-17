import { eq } from 'drizzle-orm'

/** Unlinks Telegram, if the account can still sign in with its phone number and password. */
export default defineEventHandler(async (event) => {
  const session = await requireUser(event)
  const db = useDb()
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, session.id))
  if (!u) throw createError({ statusCode: 401, statusMessage: 'Signed out' })
  if (!u.phone || !u.passwordHash) throw createError({ statusCode: 400, statusMessage: 'need_password' })
  await db.update(schema.users).set({ telegramSub: null, telegramId: null, telegramUsername: null }).where(eq(schema.users.id, u.id))
  return { ok: true }
})
