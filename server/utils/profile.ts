import { z } from 'zod'

/** What a learner says about themselves; the district goes with its region. */
export const aboutFields = {
  gender: z.enum(GENDERS),
  birthDate: z.string().refine(d => isBirthDate(d), 'birth date'),
  region: z.string().refine(r => !!regionByCode(r), 'region'),
  district: z.string().max(80),
  school: z.string().trim().min(1).max(SCHOOL_MAX).transform(s => s.replace(/\s+/g, ' ')),
  grade: z.number().int().min(1).max(MAX_GRADE)
}

/** The answers of the first questions. */
export const ProfileBody = z.object({
  /** A nickname: the ranking shows it. */
  name: z.string().trim().min(2).max(20),
  avatar: z.enum(AVATARS),
  ...aboutFields,
  courseId: z.number().int().positive().optional(),
  dailyGoal: z.union(DAILY_GOALS.map(g => z.literal(g))).optional()
}).refine(p => isDistrictOf(p.region, p.district), { message: 'district', path: ['district'] })
