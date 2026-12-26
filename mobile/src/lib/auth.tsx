/**
 * Who is signed in. The token lives in the Keychain / Keystore; the profile comes from /api/me.
 * A new account owes the onboarding questions first (the server says so when signing in).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Gender } from '@site/shared/utils/about'
import { api, ApiError, onApiSignedOut, setApiToken } from './api'
import { readSecret, writeSecret } from './storage'
import { useI18n, type Locale } from './i18n'

export interface Me {
  id: number
  name: string
  phone: string | null
  /** A password is set (the iPhone app signs in with it). */
  password: boolean
  telegram: { username: string | null, id: number | null } | null
  google: { email: string | null } | null
  role: string
  grade: number | null
  gender: Gender | null
  /** YYYY-MM-DD */
  birthDate: string | null
  region: string | null
  district: string | null
  school: string | null
  locale: string
  avatar: string | null
  courseId: number | null
  xp: number
  streak: number
  coins: number
}

/** `new`: never signed in on this phone and the welcome pages not seen. */
type Status = 'loading' | 'new' | 'signedOut' | 'onboarding' | 'signedIn'
interface AuthValue {
  status: Status
  me: Me | null
  /** The welcome pages were seen (someone new) or skipped with "I have an account"; they do not come back. */
  welcomed: (isNew: boolean) => Promise<void>
  /** Saw the welcome pages just now: the login screen starts with signing up. */
  isNew: boolean
  signIn: (token: string, onboarded: boolean) => Promise<void>
  signOut: (opts?: { remote?: boolean }) => Promise<void>
  refreshMe: () => Promise<Me | null>
  /** Ends the first questions. */
  finishOnboarding: () => Promise<void>
}

const KEY = 'botalogim.token'
const ONB = 'botalogim.onboarded'
const WELCOMED = 'botalogim.welcomed'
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

  /** `keepLocale`: a new account has no language of its own yet, so the one on screen stays. */
  const load = useCallback(async (keepLocale = false) => {
    try {
      const m = await api<Me>('/api/me')
      setMe(m)
      if (!keepLocale && (m.locale === 'uz' || m.locale === 'ru' || m.locale === 'en')) setLocale(m.locale as Locale)
      return m
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) await clear()
      return null
    }
  }, [clear, setLocale])

  const refreshMe = useCallback(() => load(), [load])

  useEffect(() => {
    onApiSignedOut(() => { void clear() })
    void (async () => {
      const token = await readSecret(KEY)
      if (!token) return setStatus((await readSecret(WELCOMED)) === '1' ? 'signedOut' : 'new')
      setApiToken(token)
      const onboarded = (await readSecret(ONB)) === '1'
      setStatus(onboarded ? 'signedIn' : 'onboarding')
      await load(!onboarded)
    })()
  }, [clear, load])

  const [isNew, setIsNew] = useState(false)
  const welcomed = useCallback(async (fresh: boolean) => {
    setIsNew(fresh)
    await writeSecret(WELCOMED, '1')
    setStatus('signedOut')
  }, [])

  const signIn = useCallback(async (token: string, onboarded: boolean) => {
    setApiToken(token)
    await writeSecret(KEY, token)
    await writeSecret(ONB, onboarded ? '1' : '0')
    await load(!onboarded)
    setStatus(onboarded ? 'signedIn' : 'onboarding')
  }, [load])

  const finishOnboarding = useCallback(async () => {
    await writeSecret(ONB, '1')
    await refreshMe()
    setStatus('signedIn')
  }, [refreshMe])

  const signOut = useCallback(async ({ remote = true } = {}) => {
    if (remote) await api('/api/app/logout', { method: 'POST' }).catch(() => {})
    await clear()
  }, [clear])

  const value = useMemo(() => ({ status, me, isNew, welcomed, signIn, signOut, refreshMe, finishOnboarding }), [status, me, isNew, welcomed, signIn, signOut, refreshMe, finishOnboarding])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useAuth = () => useContext(Ctx)
