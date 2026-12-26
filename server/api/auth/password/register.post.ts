import { z } from 'zod'
import { eq } from 'drizzle-orm'

const Body = z.object({ phone: z.string().max(30), password: z.string().max(200), device: z.string().max(80).optional() })

/**
 * Sign-up in the iPhone app: a phone number and a password. Nobody has checked the number, so it
 * never opens an account that exists, and its owner can take it over later (see ownsPhone).
 */
export default defineEventHandler(async (event) => {
  const body = await readValid(event, Body)
  const phone = normalizePhone(body.phone)
  if (!phone) throw createError({ statusCode: 400, statusMessage: 'phone' })
  const problem = passwordProblem(body.password, phone)
  if (problem) throw createError({ statusCode: 400, statusMessage: `password_${problem}` })
  // A class signs up from one school address.
  limit(`password-register:${clientIp(event)}`, 40, 60 * 60_000)
  const taken = () => createError({ statusCode: 409, statusMessage: 'phone_taken' })
  const db = useDb()
  const [old] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.phone, phone))
  if (old) throw taken()
  const passwordHash = await hashPassword(body.password)
  let user
  try {
    user = await createStudent(event, { name: prettyPhone(phone), phone, passwordHash })
  } catch (e) {
    // Two at once: the number is unique in the database.
    const [now] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.phone, phone))
    throw now ? taken() : e
  }
  return { token: await createAppToken(user.id, body.device), onboarded: false }
})
