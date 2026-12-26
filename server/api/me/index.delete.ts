import { z } from 'zod'
import { and, eq, ne, or } from 'drizzle-orm'

const Body = z.object({ confirm: z.literal(true) })

/**
 * Deletes the signed-in account and everything that belongs to it, for good: progress, attempts,
 * XP and coins, the AI tutor's chats, app sign-ins. Usage counts and page views stay without
 * the account on them. The number and Telegram account are forgotten by the login bot too, and Apple is told to end
 * the app's access to their Apple account.
 * The last admin cannot delete themselves (someone has to run the site).
 */
export default defineEventHandler(async (event) => {
  const me = await requireUser(event)
  await readValid(event, Body)
  const db = useDb()
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, me.id))
  if (!u) throw createError({ statusCode: 401, statusMessage: 'Signed out' })
  if (u.role === 'admin') {
    const [other] = await db.select({ id: schema.users.id }).from(schema.users).where(and(eq(schema.users.role, 'admin'), ne(schema.users.id, u.id))).limit(1)
    if (!other) throw createError({ statusCode: 409, statusMessage: 'last_admin' })
  }
  await db.transaction(async (tx) => {
    const forget = [
      u.phone ? eq(schema.telegramContacts.phone, u.phone) : undefined,
      u.telegramId ? eq(schema.telegramContacts.telegramId, u.telegramId) : undefined
    ].filter(Boolean)
    if (forget.length) await tx.delete(schema.telegramContacts).where(or(...forget))
    if (u.phone) await tx.delete(schema.loginCodes).where(eq(schema.loginCodes.phone, u.phone))
    await tx.delete(schema.users).where(eq(schema.users.id, u.id))
  })
  await forgetApple(u.appleToken)
  await clearUserSession(event)
  console.info(`[account] account ${u.id} deleted by its owner`)
  return { ok: true }
})
