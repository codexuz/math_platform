/** Where a student studies, asked on the website of those preparing for a school's exam. */
import { z } from 'zod'

export const PlaceBody = z.object({
  region: z.string().max(4).nullable(),
  district: z.string().max(80).nullable(),
  school: z.string().trim().max(120).nullable()
})

/** Region and district only when they belong together; the school as typed. */
export function placeOf(a: { region?: string | null, district?: string | null, school?: string | null }) {
  const region = regionByCode(a.region) ? a.region! : null
  return {
    region,
    district: region && isDistrictOf(region, a.district) ? a.district! : null,
    school: a.school?.trim() ? a.school.trim().slice(0, 120) : null
  }
}
