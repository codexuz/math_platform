/** The onboarding answers a new student gives after signing in for the first time. */
import { z } from 'zod'

export const OnbAnswers = z.object({
  name: z.string().trim().min(2).max(60),
  grade: z.number().int().min(1).max(12).nullable().optional(),
  exam: z.enum(['pm', 'ax', 'mu']).default('pm'),
  examDate: z.iso.date().nullable().optional(),
  target: z.number().min(0).max(100).nullable().optional(),
  region: z.string().max(4).nullable().optional(),
  district: z.string().max(80).nullable().optional(),
  school: z.string().trim().max(120).nullable().optional()
})
export type OnbAnswers = z.infer<typeof OnbAnswers>

/** Region and district only when they belong together; the school as typed. */
export function placeOf(a: { region?: string | null, district?: string | null, school?: string | null }) {
  const region = regionByCode(a.region) ? a.region! : null
  return {
    region,
    district: region && isDistrictOf(region, a.district) ? a.district! : null,
    school: a.school?.trim() ? a.school.trim().slice(0, 120) : null
  }
}
