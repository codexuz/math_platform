import { eq } from 'drizzle-orm'

/** Unlinks Google, if the account has another way to sign in: its phone number (and a bot code) or Telegram. */
export default defineEventHandler(async (event) => {
  const session = await requireUser(event)
  const db = useDb()
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, session.id))
  if (!u) throw createError({ statusCode: 401, statusMessage: 'Signed out' })
  if (!u.phone && !u.telegramSub) throw createError({ statusCode: 400, statusMessage: 'need_way' })
  await db.update(schema.users).set({ googleSub: null, googleEmail: null }).where(eq(schema.users.id, u.id))
  return { ok: true }
})
