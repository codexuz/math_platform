import { z } from 'zod'
import { eq } from 'drizzle-orm'

const Body = z.object({ phone: z.string().max(30), password: z.string().max(200), device: z.string().max(80).optional() })

/** Signing in to the iPhone app with a phone number and a password. */
export default defineEventHandler(async (event) => {
  const body = await readValid(event, Body)
  const phone = normalizePhone(body.phone)
  if (!phone) throw createError({ statusCode: 400, statusMessage: 'phone' })
  const ip = clientIp(event)
  limit(`password-login:${ip}`, 60, 15 * 60_000)
  limit(`password-login:${phone}:${ip}`, 10, 15 * 60_000)
  limit(`password-login:${phone}`, 100, 24 * 60 * 60_000)
  const [user] = await useDb().select().from(schema.users).where(eq(schema.users.phone, phone))
  if (!user?.passwordHash || !await verifyPassword(user.passwordHash, body.password)) throw createError({ statusCode: 401, statusMessage: 'bad_password' })
  return { token: await createAppToken(user.id, body.device), onboarded: !needsOnboarding(user) }
})
