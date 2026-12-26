/**
 * Talking to the Bötaloğim server, the same one as the website: the live site, unless EXPO_PUBLIC_API_URL
 * names another address. `EXPO_PUBLIC_API_URL=local` is the Nuxt dev server on this computer.
 */
import { Platform } from 'react-native'
import Constants from 'expo-constants'

const devHost = () => {
  // On a phone, "localhost" is the phone: use the computer that serves the bundle.
  const host = Constants.expoConfig?.hostUri?.split(':')[0]
  return host && Platform.OS !== 'web' ? `http://${host}:3000` : 'http://localhost:3000'
}

const LIVE = 'https://math.mockmee.uz'
const set = process.env.EXPO_PUBLIC_API_URL

export const API_URL = (set === 'local' ? devHost() : set || LIVE).replace(/\/$/, '')

let token: string | null = null
let onSignedOut: (() => void) | null = null
export const setApiToken = (t: string | null) => { token = t }
export const onApiSignedOut = (fn: () => void) => { onSignedOut = fn }

/** The address of an uploaded file or picture: paths on the site become full addresses. */
export const asset = (url: string) => (url.startsWith('/') ? `${API_URL}${url}` : url)
/** For players and downloads that fetch by themselves: lesson videos and files are for signed-in learners only. Never sent to another site. */
export const authHeaders = (url: string): Record<string, string> => (token && url.startsWith(`${API_URL}/`) ? { Authorization: `Bearer ${token}` } : {})

export class ApiError extends Error {
  constructor(public status: number, public code: string) { super(code) }
}

export async function api<T>(path: string, init: { method?: string, body?: unknown, query?: Record<string, string | number | undefined> } = {}): Promise<T> {
  const q = init.query ? `?${new URLSearchParams(Object.entries(init.query).filter(([, v]) => v !== undefined).map(([k, v]) => [k, String(v)]))}` : ''
  let res: Response
  try {
    res = await fetch(`${API_URL}${path}${q}`, {
      method: init.method ?? (init.body ? 'POST' : 'GET'),
      headers: {
        Accept: 'application/json',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: init.body ? JSON.stringify(init.body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'offline')
  }
  if (!res.ok) {
    const data = await res.json().catch(() => null) as { statusMessage?: string, message?: string } | null
    if (res.status === 401 && token && path !== '/api/app/logout') onSignedOut?.()
    throw new ApiError(res.status, data?.statusMessage || data?.message || `http_${res.status}`)
  }
  return res.json() as Promise<T>
}
