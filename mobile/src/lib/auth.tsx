/**
 * Who is signed in. The token lives in the Keychain / Keystore; the profile comes from /api/me.
 * A new account owes the onboarding questions first (the server says so when signing in).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, ApiError, onApiSignedOut, setApiToken } from './api'
import { readSecret, writeSecret } from './storage'
import { useI18n, type Locale } from './i18n'

export interface Me {
  id: number
  name: string
  phone: string | null
  telegram: { username: string | null, id: number | null } | null
  role: string
  grade: number | null
  locale: string
  exam: string
  xp: number
  streak: number
  goal: { examDate: string | null, target: number | null }
}

type Status = 'loading' | 'signedOut' | 'onboarding' | 'signedIn'
interface AuthValue {
  status: Status
  me: Me | null
  signIn: (token: string, onboarded: boolean) => Promise<void>
  signOut: (opts?: { remote?: boolean }) => Promise<void>
  refreshMe: () => Promise<Me | null>
  finishOnboarding: () => Promise<void>
}

const KEY = 'mathmee.token'
const ONB = 'mathmee.onboarded'
const Ctx = createContext<AuthValue>(null!)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading')
  const [me, setMe] = useState<Me | null>(null)
  const { setLocale } = useI18n()

  const clear = useCallback(async () => {
    setApiToken(null)
    setMe(null)
    await writeSecret(KEY, null)
    await writeSecret(ONB, null)
    setStatus('signedOut')
  }, [])

  const refreshMe = useCallback(async () => {
    try {
      const m = await api<Me>('/api/me')
      setMe(m)
      if (m.locale === 'uz' || m.locale === 'ru' || m.locale === 'en') setLocale(m.locale as Locale)
      return m
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) await clear()
      return null
    }
  }, [clear, setLocale])

  useEffect(() => {
    onApiSignedOut(() => { void clear() })
    void (async () => {
      const token = await readSecret(KEY)
      if (!token) return setStatus('signedOut')
      setApiToken(token)
      const onboarded = (await readSecret(ONB)) === '1'
      setStatus(onboarded ? 'signedIn' : 'onboarding')
      await refreshMe()
    })()
  }, [clear, refreshMe])

  const signIn = useCallback(async (token: string, onboarded: boolean) => {
    setApiToken(token)
    await writeSecret(KEY, token)
    await writeSecret(ONB, onboarded ? '1' : '0')
    await refreshMe()
    setStatus(onboarded ? 'signedIn' : 'onboarding')
  }, [refreshMe])

  const finishOnboarding = useCallback(async () => {
    await writeSecret(ONB, '1')
    await refreshMe()
    setStatus('signedIn')
  }, [refreshMe])

  const signOut = useCallback(async ({ remote = true } = {}) => {
    if (remote) await api('/api/app/logout', { method: 'POST' }).catch(() => {})
    await clear()
  }, [clear])

  const value = useMemo(() => ({ status, me, signIn, signOut, refreshMe, finishOnboarding }), [status, me, signIn, signOut, refreshMe, finishOnboarding])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useAuth = () => useContext(Ctx)
