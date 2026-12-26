/**
 * Sign in with Apple needs nothing set up on the server: tokens are checked with Apple's public keys.
 * The key from Apple's developer site (admin → Sign-in, stored encrypted, or APPLE_TEAM_ID,
 * APPLE_KEY_ID and APPLE_PRIVATE_KEY) is for the other end: when a student deletes the account, the app's
 * access to their Apple account is revoked, which Apple expects of apps with account deletion.
 */
export interface AppleSettings { teamId?: string, keyId?: string, privateKey?: Sealed }
export const appleSettings = () => getSetting<AppleSettings>('apple', {})

/** The configured key, or null while it is incomplete. */
export async function appleKey(): Promise<AppleKey | null> {
  const s = await appleSettings()
  const teamId = s.teamId || process.env.APPLE_TEAM_ID || ''
  const keyId = s.keyId || process.env.APPLE_KEY_ID || ''
  const privateKey = unseal(s.privateKey) || process.env.APPLE_PRIVATE_KEY || ''
  return teamId && keyId && privateKey ? { teamId, keyId, privateKey } : null
}

/** APPLE_ID_URL points these at a stand-in server for tests; it is ignored in production builds. */
export const appleEndpointsFor = () => appleEndpoints((import.meta.dev && process.env.APPLE_ID_URL) || undefined)

/** The token to keep for a later revocation, or null; signing in does not depend on it. */
export async function keepAppleToken(code: string | undefined): Promise<Sealed | null> {
  try {
    const key = code ? await appleKey() : null
    const token = key && await appleRefreshToken(appleEndpointsFor().token, key, code!)
    return token ? seal(token) : null
  } catch (e) {
    console.warn('[apple] no token to revoke later:', (e as Error).message)
    return null
  }
}

/** Ends the app's access to a deleted account's Apple account. The deletion goes on if Apple does not answer. */
export async function forgetApple(kept: Sealed | null) {
  const token = unseal(kept)
  if (!token) return
  try {
    const key = await appleKey()
    if (key) await revokeApple(appleEndpointsFor().revoke, key, token)
  } catch (e) {
    console.warn('[apple] could not revoke a deleted account:', (e as Error).message)
  }
}
