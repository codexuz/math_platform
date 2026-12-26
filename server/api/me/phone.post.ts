import { z } from 'zod'
import { eq } from 'drizzle-orm'

const Body = z.object({ phone: z.string().max(30), code: z.string().trim().regex(/^\d{6}$/) })

/**
 * Adds a phone number to an account that has none (made through Telegram's login or Google): proven like a
 * sign-in, with the code the bot sent for it, so nobody can claim someone else's number.
 */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  const body = await readValid(event, Body)
  const phone = normalizePhone(body.phone)
  if (!phone) throw createError({ statusCode: 400, statusMessage: 'phone' })
  limit(`otp-verify:${clientIp(event)}`, 30, 15 * 60_000)
  const db = useDb()
  const [u] = await db.select({ phone: schema.users.phone }).from(schema.users).where(eq(schema.users.id, id))
  if (u?.phone) throw createError({ statusCode: 409, statusMessage: 'has_phone' })
  if (!(await checkCode(phone, body.code))) throw createError({ statusCode: 401, statusMessage: 'bad_code' })
  const [taken] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.phone, phone))
  if (taken) throw createError({ statusCode: 409, statusMessage: 'phone_used' })
  await db.update(schema.users).set({ phone, phoneVerified: true }).where(eq(schema.users.id, id))
  return { ok: true }
})
