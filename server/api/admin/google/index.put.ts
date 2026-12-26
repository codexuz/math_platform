import { z } from 'zod'

const Body = z.object({
  enabled: z.boolean(),
  clientId: z.string().trim().max(200).refine(v => !v || isGoogleClientId(v), 'The Client ID ends with .apps.googleusercontent.com.'),
  /** A new secret; left out or empty keeps the saved one. */
  clientSecret: z.string().trim().max(300).optional(),
  clearSecret: z.boolean().optional()
})

/** Saves the Google sign-in settings; the secret is encrypted before it is stored. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const body = await readValid(event, Body)
  const old = await googleSettings()
  await setSetting('google', {
    enabled: body.enabled,
    clientId: body.clientId || undefined,
    clientSecret: body.clearSecret ? undefined : body.clientSecret ? seal(body.clientSecret) : old.clientSecret
  } satisfies GoogleSettings, user.id)
  return { ok: true }
})
