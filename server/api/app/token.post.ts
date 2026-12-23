import { z } from 'zod'

const Body = z.object({ code: z.string().max(100), device: z.string().max(80).optional() })

/** Trades the one-time code from the Telegram sign-in for the app's bearer token. */
export default defineEventHandler(async (event) => {
  const body = await readValid(event, Body)
  limit(`app-token:${clientIp(event)}`, 30, 15 * 60_000)
  const taken = await takeHandoff(body.code, 'token')
  if (!taken) throw createError({ statusCode: 401, statusMessage: 'expired' })
  const { user, parentUntil } = taken
  return { token: await createAppToken(user.id, body.device, parentUntil), onboarded: !needsOnboarding(user) }
})
