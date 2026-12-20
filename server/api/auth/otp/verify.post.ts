import { z } from 'zod'

const Body = z.object({ phone: z.string().max(30), code: z.string().trim().regex(/^\d{6}$/), next: z.string().max(300).optional() })

/** Step two: the code the bot sent. Signs in (a new number makes an account that is onboarded next). */
export default defineEventHandler(async (event) => {
  const body = await readValid(event, Body)
  const phone = normalizePhone(body.phone)
  if (!phone) throw createError({ statusCode: 400, statusMessage: 'phone' })
  limit(`otp-verify:${clientIp(event)}`, 30, 15 * 60_000)
  if (!(await checkCode(phone, body.code))) throw createError({ statusCode: 401, statusMessage: 'bad_code' })
  return { to: await phoneSignIn(event, phone, safeNext(body.next)) }
})
