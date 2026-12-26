/** Rules for the iPhone app's passwords, the same in the app, on the site and on the server. */
export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 100

/** What is wrong with a new password: too short, or the first thing someone would guess. */
export function passwordProblem(password: string, phone?: string | null): 'short' | 'weak' | null {
  if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) return 'short'
  const p = password.toLowerCase()
  const digits = phone?.replace(/\D/g, '') ?? ''
  if (new Set(p).size < 3 || '01234567890123456789'.includes(p) || '98765432109876543210'.includes(p)) return 'weak'
  if (digits && (digits.endsWith(p.replace(/\D/g, '')) && /^[\d\s+()-]+$/.test(p))) return 'weak'
  return ['password', 'password1', 'parol123', 'parol1234', 'qwerty123', 'qwertyui', 'qwertyuiop', 'botalogim', 'bötaloğim'].includes(p) ? 'weak' : null
}
