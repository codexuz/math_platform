import { eq, sql } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ id: z.number().int().positive(), placement: z.string().refine(isAdPlacement) })

/**
 * An ad was seen: at least half of it on screen for a second (the browser decides). The same
 * browser counts once per ad and placement a minute, so reloads do not inflate the numbers.
 */
export default defineEventHandler(async (event) => {
  setResponseStatus(event, 204)
  const body = Body.safeParse(await readBody(event).catch(() => null))
  if (!body.success) return null
  const { id, placement } = body.data
  if (deviceOf(getRequestHeader(event, 'user-agent')) === 'bot') return null
  try {
    limit(`adview:${visitorId(event)}:${id}:${placement}`, 1, 60_000)
  } catch {
    return null
  }
  const [ad] = await useDb().update(schema.ads).set({ views: sql`${schema.ads.views} + 1` }).where(eq(schema.ads.id, id)).returning({ id: schema.ads.id })
  if (ad) await track(event, 'ad_view', { refId: id, placement })
  return null
})
