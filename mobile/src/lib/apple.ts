import * as AppleAuthentication from 'expo-apple-authentication'
import { api } from './api'

/**
 * Apple's own sheet, then the server checks what it gave. No name or e-mail is asked for: the
 * onboarding asks for a nickname. Gives null when the sheet was closed.
 */
export async function withApple<T>(link = false): Promise<T | null> {
  try {
    const c = await AppleAuthentication.signInAsync()
    return await api<T>('/api/auth/apple', { body: { identityToken: c.identityToken ?? '', code: c.authorizationCode ?? undefined, link: link || undefined, device: 'ios' } })
  } catch (e) {
    if ((e as { code?: string }).code === 'ERR_REQUEST_CANCELED') return null
    throw e
  }
}
