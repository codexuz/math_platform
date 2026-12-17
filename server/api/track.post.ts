import { pagePath } from '../utils/track-kit'

/**
 * A page view, sent by the browser on every page change (navigator.sendBeacon). Answers 204 and
 * never fails loudly: a lost page view is not worth an error.
 */
export default defineEventHandler(async (event) => {
  setResponseStatus(event, 204)
  const body = await readBody(event).catch(() => null) as { path?: unknown } | null
  const path = pagePath(body?.path)
  if (!path) return null
  try {
    limit(`track:${visitorId(event)}`, 60, 60_000)
  } catch {
    return null
  }
  await track(event, 'page_view', { path })
  return null
})
