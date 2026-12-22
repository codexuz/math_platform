/**
 * Who is signed in. The token lives in the Keychain / Keystore; the profile comes from /api/me.
 * A new account owes the onboarding questions first (the server says so when signing in).
 * One account can hold several children: `switchProfile` plays as one of them.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, ApiError, onApiSignedOut, setApiProfile, setApiToken } from './api'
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
  child: boolean
  avatar: string | null
  courseId: number | null
  dailyGoal: number
  xp: number
  streak: number
  coins: number
  goal: { examDate: string | null, target: number | null }
}

/** `new`: never signed in on this phone and the welcome pages not seen. */
type Status = 'loading' | 'new' | 'signedOut' | 'onboarding' | 'signedIn'
interface AuthValue {
  status: Status
  me: Me | null
  /** The welcome pages were seen or skipped; they do not come back. */
  welcomed: () => Promise<void>
  signIn: (token: string, onboarded: boolean) => Promise<void>
  signOut: (opts?: { remote?: boolean }) => Promise<void>
  refreshMe: () => Promise<Me | null>
  /** Ends the first questions, playing as the profile they made. */
  finishOnboarding: (profileId: number) => Promise<void>
  switchProfile: (id: number) => Promise<void>
}

const KEY = 'botalogim.token'
const ONB = 'botalogim.onboarded'
const PROFILE = 'botalogim.profile'
const WELCOMED = 'botalogim.welcomed'
const Ctx = createContext<AuthValue>(null!)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading')
  const [me, setMe] = useState<Me | null>(null)
  const { setLocale } = useI18n()

  const clear = useCallback(async () => {
    setApiToken(null)
    setApiProfile(null)
    setMe(null)
    await writeSecret(KEY, null)
    await writeSecret(ONB, null)
    await writeSecret(PROFILE, null)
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
      // The profile was deleted on another phone: play as the account again.
      if (e instanceof ApiError && e.status === 403) {
        setApiProfile(null)
        await writeSecret(PROFILE, null)
        const m = await api<Me>('/api/me').catch(() => null)
        setMe(m)
        return m
      }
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
      setApiProfile(Number(await readSecret(PROFILE)) || null)
      const onboarded = (await readSecret(ONB)) === '1'
      setStatus(onboarded ? 'signedIn' : 'onboarding')
      await load(!onboarded)
    })()
  }, [clear, load])

  const welcomed = useCallback(async () => {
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

  const switchProfile = useCallback(async (id: number) => {
    setApiProfile(id)
    await writeSecret(PROFILE, String(id))
    await refreshMe()
  }, [refreshMe])

  const finishOnboarding = useCallback(async (profileId: number) => {
    await writeSecret(ONB, '1')
    await switchProfile(profileId)
    setStatus('signedIn')
  }, [switchProfile])

  const signOut = useCallback(async ({ remote = true } = {}) => {
    if (remote) await api('/api/app/logout', { method: 'POST' }).catch(() => {})
    await clear()
  }, [clear])

  const value = useMemo(() => ({ status, me, welcomed, signIn, signOut, refreshMe, finishOnboarding, switchProfile }), [status, me, welcomed, signIn, signOut, refreshMe, finishOnboarding, switchProfile])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useAuth = () => useContext(Ctx)
