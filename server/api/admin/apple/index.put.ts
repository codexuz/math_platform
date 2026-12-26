import { z } from 'zod'

const id = (what: string) => z.string().trim().refine(v => !v || isAppleId(v), `The ${what} is 10 capital letters and digits.`)
const Body = z.object({
  teamId: id('Team ID'),
  keyId: id('Key ID'),
  /** The text of the .p8 file; left out or empty keeps the saved one. */
  privateKey: z.string().max(5000).optional(),
  clearKey: z.boolean().optional()
})

/** Saves the key for revoking Apple sign-ins; it is encrypted before it is stored. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const body = await readValid(event, Body)
  const old = await appleSettings()
  const pem = body.privateKey?.trim() ? applePem(body.privateKey) : null
  if (pem) {
    try {
      await appleClientSecret({ teamId: 'T', keyId: 'K', privateKey: pem })
    } catch {
      throw createError({ statusCode: 400, statusMessage: 'That is not a key from Apple. Paste the whole text of the .p8 file.' })
    }
  }
  await setSetting('apple', {
    teamId: body.teamId || undefined,
    keyId: body.keyId || undefined,
    privateKey: body.clearKey ? undefined : pem ? seal(pem) : old.privateKey
  } satisfies AppleSettings, user.id)
  return { ok: true }
})
