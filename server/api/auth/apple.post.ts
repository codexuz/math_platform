import { createHash } from 'node:crypto'
import { z } from 'zod'
import { eq } from 'drizzle-orm'

const Body = z.object({
  identityToken: z.string().max(5000),
  code: z.string().max(1000).optional(),
  /** Adds Apple to the account the app is signed in to (one made with Telegram, Google or a number). */
  link: z.boolean().optional(),
  device: z.string().max(80).optional()
})

/** The iPhone app's Sign in with Apple: opens the account of this Apple account, or makes a new one. */
export default defineEventHandler(async (event) => {
  const body = await readValid(event, Body)
  const me = body.link ? await requireUser(event) : null
  limit(`apple:${clientIp(event)}`, 60, 15 * 60_000)
  let appleSub: string
  try {
    appleSub = await verifyAppleToken(body.identityToken, {
      keys: signingKeys(appleEndpointsFor().jwks),
      // Expo Go signs in as itself.
      appIds: import.meta.dev ? [APPLE_APP_ID, 'host.exp.Exponent'] : undefined
    })
  } catch (e) {
    console.warn('[apple] sign-in refused:', (e as Error).message)
    throw createError({ statusCode: 400, statusMessage: 'apple_failed' })
  }
  // Each token opens the account once; Apple's live 10 minutes or longer.
  limit(`apple-token:${createHash('sha256').update(body.identityToken).digest('hex')}`, 1, 24 * 60 * 60_000)

  const db = useDb()
  const find = async () => (await db.select().from(schema.users).where(eq(schema.users.appleSub, appleSub)))[0]
  const owner = await find()
  if (me && owner && owner.id !== me.id) throw createError({ statusCode: 409, statusMessage: 'apple_taken' })
  const appleToken = await keepAppleToken(body.code)
  if (me) {
    await db.update(schema.users).set({ appleSub, ...(appleToken ? { appleToken } : {}) }).where(eq(schema.users.id, me.id))
    return { ok: true }
  }

  let user = owner
  if (user) {
    if (appleToken) await db.update(schema.users).set({ appleToken }).where(eq(schema.users.id, user.id))
  } else {
    try {
      user = await createStudent(event, { name: 'Apple', phone: null, appleSub, appleToken })
    } catch (e) {
      // Two taps at once: the Apple account is unique in the database.
      user = await find()
      if (!user) throw e
    }
  }
  return { token: await createAppToken(user.id, body.device), onboarded: !needsOnboarding(user) }
})
