import { eq, sql } from 'drizzle-orm'

/** A tap on news or an ad: counted, then sent on to its page. With `count` it is only counted: the app opens its own screens itself. */
export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const [ad] = Number.isInteger(id) && id > 0 ? await useDb().select({ url: schema.ads.url }).from(schema.ads).where(eq(schema.ads.id, id)) : []
  if (!ad || !isStoryLink(ad.url)) throw createError({ statusCode: 404, statusMessage: 'No such ad' })
  const { p: placement, count } = getQuery(event)
  setHeader(event, 'cache-control', 'no-store')
  setHeader(event, 'x-robots-tag', 'noindex, nofollow')
  let counted = deviceOf(getRequestHeader(event, 'user-agent')) !== 'bot'
  try {
    if (counted) limit(`adclick:${visitorId(event)}:${id}`, 3, 60_000)
  } catch {
    counted = false
  }
  if (counted) {
    await useDb().update(schema.ads).set({ clicks: sql`${schema.ads.clicks} + 1` }).where(eq(schema.ads.id, id))
    await track(event, 'ad_click', { refId: id, placement: isAdPlacement(placement) ? placement : null })
  }
  if (count) return { ok: true }
  return sendRedirect(event, ad.url, 302)
})
