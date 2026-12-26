/** The signed-in student, shared by the layout and pages (refresh after XP-changing actions). */
export interface Me {
  id: number
  name: string
  /** Empty for accounts made through Google, or through Telegram without a number. */
  phone: string | null
  /** A password is set (the iPhone app signs in with it). */
  password: boolean
  telegram: { username: string | null, id: number | null } | null
  google: { email: string | null } | null
  role: 'student' | 'teacher' | 'admin'
  grade: number | null
  gender: Gender | null
  /** YYYY-MM-DD */
  birthDate: string | null
  region: string | null
  district: string | null
  school: string | null
  avatar: string | null
  courseId: number | null
  /** What the open course teaches. */
  subject: CourseSubject | null
  locale: string
  xp: number
  streak: number
  bestStreak: number
  coins: number
  activeToday: boolean
}

export function useMe() {
  return useFetch<Me>('/api/me', { key: 'me', dedupe: 'defer' })
}

/** A readable message for a failed request: our known codes are translated, the rest shown as sent. */
export function useApiError() {
  const { t, te } = useI18n()
  const toast = useToast()
  return (e: unknown) => {
    const err = e as { data?: { statusMessage?: string, message?: string }, statusMessage?: string }
    const code = err?.data?.statusMessage || err?.statusMessage || ''
    const description = te(`err.${code}`) ? t(`err.${code}`) : (code || t('err.generic'))
    toast.add({ title: t('err.title'), description, color: 'error', icon: 'i-lucide-circle-alert' })
  }
}

/** The sign-in ways the admin has switched on (shared by the login page, settings and the Telegram and Google buttons). */
export interface AuthProviders {
  phone: boolean
  telegram: boolean
  telegramWidget: { clientId: string, phone: boolean } | null
  google: boolean
}
export function useAuthProviders() {
  return useFetch<AuthProviders>('/api/auth/providers', { key: 'auth-providers', default: () => ({ phone: false, telegram: false, telegramWidget: null, google: false }) })
}

/** What went wrong at Telegram or Google, from the address they came back to (`?tg=…`, `?google=…`): the key of its text, or null. */
export function signInProblem(query: Record<string, unknown>): string | null {
  const way = query.google ? 'google' : 'tg'
  const code = query[way]
  return typeof code === 'string' && ['cancelled', 'expired', 'failed', 'off', 'taken'].includes(code) ? `auth.${way}.${code}` : null
}
