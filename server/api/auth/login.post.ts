import { z } from 'zod'
import { eq } from 'drizzle-orm'

const Body = z.object({ phone: z.string().max(30), password: z.string().min(1).max(100) })

export default defineEventHandler(async (event) => {
  const body = await readValid(event, Body)
  const phone = normalizePhone(body.phone)
  limit(`login:${clientIp(event)}`, 20, 15 * 60_000)
  if (phone) limit(`login:${phone}`, 8, 15 * 60_000)
  const [user] = phone ? await useDb().select().from(schema.users).where(eq(schema.users.phone, phone)) : []
  // The same answer whether the number is unknown or the password is wrong.
  if (!user || !(await verifyPassword(user.passwordHash, body.password))) {
    throw createError({ statusCode: 401, statusMessage: 'bad_login' })
  }
  await setUserSession(event, { user: { id: user.id, name: user.name, role: user.role }, loggedInAt: Date.now() })
  return { ok: true, role: user.role }
})
