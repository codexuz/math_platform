/**
 * Pure helpers for usage tracking: what kind of device a browser is, and how a page address is
 * grouped for the statistics. Kept free of Nuxt so the tests can import them.
 */

export type Device = 'phone' | 'tablet' | 'desktop' | 'bot'

const BOT_RE = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|curl|wget|python-requests|axios|node-fetch/i

/** The kind of device a User-Agent belongs to. */
export function deviceOf(ua: string | undefined | null): Device {
  if (!ua) return 'bot'
  if (BOT_RE.test(ua)) return 'bot'
  if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua)) return 'tablet'
  if (/Mobi|iPhone|iPod|Android|Opera Mini|IEMobile/i.test(ua)) return 'phone'
  return 'desktop'
}

/**
 * The page address as it is counted: no query or hash, no trailing slash, and numbers and long
 * random-looking segments replaced by ":id", so /app/mocks/12 and /app/mocks/13 count as one page.
 * Null for addresses that are not counted (admin pages, API, files).
 */
export function pagePath(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw.startsWith('/') || raw.length > 300) return null
  let p = raw.split(/[?#]/)[0] ?? '/'
  if (/^\/(admin|api|_nuxt|media|__)/.test(p)) return null
  if (/\.[a-z0-9]{2,5}$/i.test(p)) return null
  p = p.split('/').map(s => /^\d+$/.test(s) || /^[0-9a-f-]{16,}$/i.test(s) ? ':id' : s).join('/')
  if (p.length > 1) p = p.replace(/\/+$/, '')
  return p || '/'
}

/** A new random visitor id (kept in a cookie). */
export function newVisitorId(): string {
  const b = new Uint8Array(12)
  crypto.getRandomValues(b)
  return Array.from(b, x => x.toString(16).padStart(2, '0')).join('')
}

export const isVisitorId = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f]{24}$/.test(v)
