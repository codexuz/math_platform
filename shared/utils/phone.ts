/** Phone numbers of Uzbekistan: +998 and nine digits, of which only the nine are typed. */

/** The nine local digits (or as many as there are so far), whether +998 was typed or pasted too. */
export function phoneDigits(input: string): string {
  const d = String(input ?? '').replace(/\D/g, '')
  // 99 8… is also a real number of its own, so 998 is the country only with a plus or a full number after it.
  const country = d.startsWith('998') && (d.length > 9 || /^\s*\+/.test(input))
  return country ? d.slice(3) : d
}

/** Grouped the way numbers are written here: 90 123 45 67. */
export const groupPhone = (input: string) =>
  phoneDigits(input).slice(0, 9).replace(/^(\d{2})(\d{1,3})?(\d{1,2})?(\d{1,2})?$/, (_, ...g) => g.slice(0, 4).filter(Boolean).join(' '))

/** +998901234567, or null when it is not a whole number. */
export function normalizePhone(input: string): string | null {
  const d = phoneDigits(input)
  return /^\d{9}$/.test(d) ? `+998${d}` : null
}
