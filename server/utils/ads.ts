import { and, desc, eq, gt, inArray, isNull, lt, or, sql } from 'drizzle-orm'
import type { H3Event } from 'h3'

/** The ads settings, completed with defaults. */
export async function getAdsSettings(): Promise<AdsSettings> {
  return adsSettings(await getSetting<Record<string, unknown>>('ads', {}))
}

/** Whether AdSense may be used for this visitor: never inside a web view, which it does not allow. */
export const adsenseAllowed = (event: H3Event) => !getCookie(event, 'mm_app')

/**
 * One item for a placement, or null when none is due: news first, else picked by weight among those running
 * now. Sheets and full pages are for signed-in learners, who get each one as often as it says and never two
 * within the minutes set for all of them.
 */
export async function serveHouseAd(placement: AdPlacement, { lang = 'uz', userId = null }: { lang?: string, userId?: number | null } = {}): Promise<PublicAd | null> {
  const def = placementDef(placement)
  const settings = await getAdsSettings()
  if (!def || settings.placements[placement].provider === 'off') return null
  const now = new Date()
  const a = schema.ads
  const db = useDb()
  let rows = (await db.select().from(a).where(and(
    eq(a.status, 'active'),
    sql`${placement} = any(${a.placements})`,
    inArray(a.format, def.formats),
    or(isNull(a.startsAt), lt(a.startsAt, now)),
    or(isNull(a.endsAt), gt(a.endsAt, now)),
    or(isNull(a.maxViews), sql`${a.views} < ${a.maxViews}`)
  ))).filter(r => mayRun(r.kind, settings.placements[placement].provider, settings.enabled))
  if (rows.some(r => isPopup(r.format))) {
    if (!userId) return null
    const seen = await db.select().from(schema.adSeen).where(eq(schema.adSeen.userId, userId)).orderBy(desc(schema.adSeen.seenAt))
    if (seen[0] && now.getTime() - seen[0].seenAt.getTime() < settings.interstitialEveryMin * 60_000) return null
    rows = rows.filter(r => dueAgain(r.repeat, seen.find(s => s.adId === r.id)?.seenAt ?? null, now))
  }
  const news = rows.filter(r => r.kind === 'news')
  const ad = pickWeighted(news.length ? news : rows)
  return ad ? publicAd(ad, lang) : null
}

export function publicAd(ad: typeof schema.ads.$inferSelect, lang = 'uz'): PublicAd {
  return {
    id: ad.id,
    kind: ad.kind,
    format: ad.format,
    ...adText(ad, lang),
    imageUrl: ad.imageUrl,
    imageWideUrl: ad.imageWideUrl,
    advertiser: ad.advertiser,
    url: ad.url || null,
    domain: adDomain(ad.url),
    countdownSec: ad.countdownSec
  }
}
