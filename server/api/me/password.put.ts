import { z } from 'zod'
import { eq } from 'drizzle-orm'

const Body = z.object({
  password: z.string().max(200),
  /** To replace a password: the old one, or a code from the bot when it is forgotten. */
  current: z.string().max(200).optional(),
  code: z.string().trim().regex(/^\d{6}$/).optional()
})

/** Sets or changes the password for the iPhone app; a change signs out the account's other apps. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  const body = await readValid(event, Body)
  const db = useDb()
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, id))
  if (!u) throw createError({ statusCode: 401, statusMessage: 'Signed out' })
  if (!u.phone) throw createError({ statusCode: 400, statusMessage: 'no_phone' })
  const problem = passwordProblem(body.password, u.phone)
  if (problem) throw createError({ statusCode: 400, statusMessage: `password_${problem}` })
  limit(`password-set:${id}`, 10, 15 * 60_000)
  if (u.passwordHash) {
    if (body.code) {
      if (!await checkCode(u.phone, body.code)) throw createError({ statusCode: 400, statusMessage: 'bad_code' })
    } else if (!body.current || !await verifyPassword(u.passwordHash, body.current)) {
      throw createError({ statusCode: 400, statusMessage: 'bad_current' })
    }
  }
  await db.update(schema.users).set({ passwordHash: await hashPassword(body.password), ...(body.code ? { phoneVerified: true } : {}) }).where(eq(schema.users.id, id))
  if (u.passwordHash) await revokeOtherAppTokens(event, id)
  return { ok: true }
})
