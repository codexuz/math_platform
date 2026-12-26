import { isNotNull } from 'drizzle-orm'

/** Google sign-in settings (the secret only as …abcd), and how many accounts use Google. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const s = await googleSettings()
  return {
    enabled: s.enabled,
    clientId: s.clientId ?? '',
    secret: { hasKey: !!s.clientSecret, hint: s.clientSecret?.hint ?? null, readable: s.clientSecret ? unseal(s.clientSecret) !== null : null },
    env: { clientId: !!process.env.GOOGLE_CLIENT_ID, clientSecret: !!process.env.GOOGLE_CLIENT_SECRET },
    redirectUri: googleRedirectUri(event),
    active: !!(await googleClient()),
    linked: await useDb().$count(schema.users, isNotNull(schema.users.googleSub))
  }
})
