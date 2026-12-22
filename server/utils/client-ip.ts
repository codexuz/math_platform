import type { H3Event } from 'h3'

/**
 * The caller's address from `X-Forwarded-For`. Each proxy adds the address it was called from at the
 * end, and the caller can write anything before that. So the list is counted from the right: with one
 * proxy of ours the last address is true, with two the one before it. Null when no proxy is trusted.
 */
export function forwardedIp(header: string | undefined, proxies: number): string | null {
  if (proxies < 1) return null
  const list = (header ?? '').split(',').map(v => v.trim()).filter(Boolean)
  return list.at(-proxies) ?? list[0] ?? null
}

/** How many proxies of ours stand in front of the app: one (Coolify's Traefik) unless TRUSTED_PROXIES says otherwise. */
export function trustedProxies(value = process.env.TRUSTED_PROXIES) {
  return /^\d$/.test(value?.trim() ?? '') ? Number(value) : 1
}

/** The caller's address, for limits. */
export const clientIp = (event: H3Event) => forwardedIp(getHeader(event, 'x-forwarded-for'), trustedProxies()) ?? getRequestIP(event) ?? 'local'
