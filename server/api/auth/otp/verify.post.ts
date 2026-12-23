import { z } from 'zod'

const Body = z.object({
  phone: z.string().max(30),
  code: z.string().trim().regex(/^\d{6}$/),
  next: z.string().max(300).optional(),
  /** From the mobile app: answer with a bearer token instead of relying on the cookie. */
  app: z.boolean().optional(),
  device: z.string().max(80).optional()
})

/** Step two: the code the bot sent. Signs in (a new number makes an account that is onboarded next). */
export default defineEventHandler(async (event) => {
  const body = await readValid(event, Body)
  const phone = normalizePhone(body.phone)
  if (!phone) throw createError({ statusCode: 400, statusMessage: 'phone' })
  limit(`otp-verify:${clientIp(event)}`, 30, 15 * 60_000)
  if (!(await checkCode(phone, body.code))) throw createError({ statusCode: 401, statusMessage: 'bad_code' })
  const { to, user } = await phoneSignIn(event, phone, safeNext(body.next))
  if (!body.app) return { to }
  return { to, token: await createAppToken(user.id, body.device, new Date(parentCloses())), onboarded: !needsOnboarding(user) }
})
