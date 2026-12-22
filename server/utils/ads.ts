import { and, eq, gt, isNull, lt, or, sql } from 'drizzle-orm'
import type { H3Event } from 'h3'

/** The ads settings, completed with defaults. */
export async function getAdsSettings(): Promise<AdsSettings> {
  return adsSettings(await getSetting<Record<string, unknown>>('ads', {}))
}

/** Whether this visitor may see ads: never inside the app (AdSense does not allow web views), never a child's profile. */
export async function adsAllowed(event: H3Event) {
  if (getCookie(event, 'mm_app')) return false
  const user = await sessionUser(event)
  return !user || !(await isChild(user.id))
}

/** The exam of the signed-in student, to show only ads meant for it (null when signed out). */
async function viewerExam(event: H3Event): Promise<string | null> {
  const user = await sessionUser(event)
  const id = user?.id
  if (!id) return null
  const [row] = await useDb().select({ exam: schema.users.exam }).from(schema.users).where(eq(schema.users.id, id))
  return row?.exam ?? null
}

/** One house ad for a placement, picked by weight among those running now; null when none. */
export async function serveHouseAd(event: H3Event, placement: AdPlacement): Promise<PublicAd | null> {
  const def = placementDef(placement)
  if (!def) return null
  const exam = await viewerExam(event)
  const now = new Date()
  const a = schema.ads
  const rows = await useDb().select().from(a).where(and(
    eq(a.status, 'active'),
    sql`${placement} = any(${a.placements})`,
    sql`${a.format} = any(${sql.raw(`array[${def.formats.map(f => `'${f}'`).join(',')}]`)})`,
    or(isNull(a.startsAt), lt(a.startsAt, now)),
    or(isNull(a.endsAt), gt(a.endsAt, now)),
    or(isNull(a.maxViews), sql`${a.views} < ${a.maxViews}`),
    exam ? sql`(cardinality(${a.exams}) = 0 or ${exam} = any(${a.exams}))` : sql`cardinality(${a.exams}) = 0`
  ))
  const ad = pickWeighted(rows)
  return ad ? publicAd(ad) : null
}

export function publicAd(ad: typeof schema.ads.$inferSelect): PublicAd {
  return {
    id: ad.id,
    format: ad.format,
    title: ad.title,
    body: ad.body,
    cta: ad.cta,
    imageUrl: ad.imageUrl,
    imageWideUrl: ad.imageWideUrl,
    advertiser: ad.advertiser,
    domain: adDomain(ad.url)
  }
}
