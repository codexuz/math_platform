import type { AiCourse } from '../../../jobs/course'
import { and, eq, sql } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({
  courseId: z.number().int().positive(),
  levelId: z.number().int().positive(),
  units: z.array(z.object({
    emoji: z.string().trim().min(1).max(16),
    title: LocText(80),
    steps: z.array(z.object({ kind: z.enum(STEP_KINDS), title: LocText(160), summary: LocTextOpt(600) })).max(12)
  })).min(1).max(8),
  /** What to write into the new steps; null adds only the plan. */
  write: z.object({ lecture: z.boolean(), exercises: z.boolean(), questions: z.number().int().min(0).max(10), testQuestions: z.number().int().min(0).max(20), instructions: z.string().trim().max(2000) }).nullable()
})

/** Adds a planned set of units to a level as drafts and, when asked, starts writing their content. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const { courseId, levelId, units, write } = await readValid(event, Body)
  if (write) await providerConfig()
  const db = useDb()
  const [level] = await db.select({ id: schema.courseLevels.id }).from(schema.courseLevels).where(and(eq(schema.courseLevels.id, levelId), eq(schema.courseLevels.courseId, courseId)))
  if (!level) throw createError({ statusCode: 400, statusMessage: 'That level is not in this course.' })
  const added = await db.transaction(async (tx) => {
    const [{ next } = { next: 0 }] = await tx.select({ next: sql<number>`coalesce(max(${schema.units.position}) + 1, 0)::int` }).from(schema.units).where(eq(schema.units.courseId, courseId))
    const steps: { id: number, kind: StepKind }[] = []
    let first = 0
    for (const [i, u] of units.entries()) {
      const [unit] = await tx.insert(schema.units).values({ courseId, levelId, title: u.title, emoji: u.emoji, position: next + i }).returning({ id: schema.units.id })
      first ||= unit!.id
      if (u.steps.length) steps.push(...await tx.insert(schema.lessons).values(u.steps.map((s, position) => ({ ...s, courseId, unitId: unit!.id, position }))).returning({ id: schema.lessons.id, kind: schema.lessons.kind }))
    }
    return { unitId: first, steps }
  })
  const todo = write
    ? added.steps.flatMap((s): AiCourse['steps'] => s.kind === 'lesson'
        ? (write.lecture || write.exercises || write.questions ? [{ id: s.id, lecture: write.lecture, exercises: write.exercises, questions: write.questions }] : [])
        : s.kind === 'test' && write.testQuestions ? [{ id: s.id, lecture: false, exercises: false, questions: write.testQuestions }] : [])
    : []
  const job = todo.length ? await enqueue('ai.course', { courseId, steps: todo, instructions: write!.instructions || undefined }, user.id) : null
  return { unitId: added.unitId, steps: added.steps.length, jobId: job?.id ?? null }
})
