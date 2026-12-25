import { z } from 'zod'

/** What a learner says about themselves at the start. */
export const ProfileBody = z.object({
  /** A nickname: the ranking shows it. */
  name: z.string().trim().min(2).max(20),
  avatar: z.enum(AVATARS),
  grade: z.number().int().min(1).max(MAX_GRADE),
  courseId: z.number().int().positive().optional(),
  dailyGoal: z.union(DAILY_GOALS.map(g => z.literal(g))).optional()
})
