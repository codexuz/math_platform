import { isNotNull } from 'drizzle-orm'

/** The key for revoking Apple sign-ins (never sent back), and how many accounts use Apple. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const s = await appleSettings()
  return {
    teamId: s.teamId ?? '',
    keyId: s.keyId ?? '',
    key: { saved: !!s.privateKey, readable: s.privateKey ? unseal(s.privateKey) !== null : null },
    env: { teamId: !!process.env.APPLE_TEAM_ID, keyId: !!process.env.APPLE_KEY_ID, privateKey: !!process.env.APPLE_PRIVATE_KEY },
    appId: APPLE_APP_ID,
    ready: !!(await appleKey()),
    linked: await useDb().$count(schema.users, isNotNull(schema.users.appleSub))
  }
})
