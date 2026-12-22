/**
 * Secrets the admin types into the app (AI API keys) are kept encrypted in the database with
 * AES-256-GCM. The key comes from SETTINGS_SECRET, or from NUXT_SESSION_PASSWORD when that is not
 * set; if it changes, saved keys can no longer be read and have to be entered again.
 */
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'

export interface Sealed { iv: string, tag: string, data: string, hint: string }

function key() {
  const secret = process.env.SETTINGS_SECRET || process.env.NUXT_SESSION_PASSWORD
  if (!secret) throw createError({ statusCode: 500, statusMessage: 'Set SETTINGS_SECRET (or NUXT_SESSION_PASSWORD) to store API keys.' })
  // The old name stays: changing it would make every saved key and token unreadable.
  return createHash('sha256').update(`mathmee-settings:${secret}`).digest()
}

/** The last 4 characters, to show which key is saved without showing it. */
export const keyHint = (plain: string) => (plain.length > 8 ? `…${plain.slice(-4)}` : '…')

export function seal(plain: string): Sealed {
  const iv = randomBytes(12)
  const c = createCipheriv('aes-256-gcm', key(), iv)
  const data = Buffer.concat([c.update(plain, 'utf8'), c.final()])
  return { iv: iv.toString('base64'), tag: c.getAuthTag().toString('base64'), data: data.toString('base64'), hint: keyHint(plain) }
}

/** The secret, or null when it cannot be read (the server secret changed). */
export function unseal(s: Sealed | null | undefined): string | null {
  if (!s?.data) return null
  try {
    const d = createDecipheriv('aes-256-gcm', key(), Buffer.from(s.iv, 'base64'))
    d.setAuthTag(Buffer.from(s.tag, 'base64'))
    return Buffer.concat([d.update(Buffer.from(s.data, 'base64')), d.final()]).toString('utf8')
  } catch {
    return null
  }
}
