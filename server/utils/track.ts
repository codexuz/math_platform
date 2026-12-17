import type { H3Event } from 'h3'
import { deviceOf, isVisitorId, newVisitorId } from './track-kit'

export type EventType = 'page_view' | 'ad_view' | 'ad_click' | 'story_view' | 'story_click'

const VISITOR_COOKIE = 'vid'

/**
 * The visitor id for this browser: read from its cookie, or made and set now. It is a random id,
 * not tied to anything else, so visits before signing in can be counted without storing IPs.
 */
export function visitorId(event: H3Event): string {
  const have = getCookie(event, VISITOR_COOKIE)
  if (isVisitorId(have)) return have
  const id = newVisitorId()
  setCookie(event, VISITOR_COOKIE, id, { maxAge: 400 * 86400, httpOnly: true, sameSite: 'lax', path: '/', secure: !import.meta.dev })
  return id
}

/**
 * Records one event for the statistics. It never throws: tracking must not break the page it
 * is tracking. Bots are not recorded.
 */
export async function track(event: H3Event, type: EventType, data: { path?: string | null, refId?: number | null, placement?: string | null } = {}) {
  try {
    const device = deviceOf(getRequestHeader(event, 'user-agent'))
    if (device === 'bot') return
    const session = await getUserSession(event).catch(() => null)
    const lang = getCookie(event, 'lang')
    await useDb().insert(schema.events).values({
      type,
      userId: session?.user?.id ?? null,
      visitor: visitorId(event),
      path: data.path ?? null,
      refId: data.refId ?? null,
      placement: data.placement ?? null,
      device,
      lang: lang && /^(uz|ru|en)$/.test(lang) ? lang : null
    })
  } catch (e) {
    console.warn('[track]', (e as Error).message)
  }
}

/** Old events are dropped after this many days (the statistics look back at most a year). */
export const EVENTS_KEEP_DAYS = 400
