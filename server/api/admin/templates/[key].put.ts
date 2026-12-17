import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { QUESTION_TYPES, SUBJECTS, type QuestionType, type Subject } from '#shared/utils/bank'

const L = z.object({ uz: z.string().min(1).max(100), ru: z.string().max(100).optional(), en: z.string().max(100).optional() })
const Body = z.object({
  timeMin: z.number().int().min(5).max(600),
  sections: z.array(z.object({ from: z.number().int().min(1), to: z.number().int().min(1), type: z.enum(QUESTION_TYPES as [QuestionType, ...QuestionType[]]), points: z.number().min(0).max(100), label: L, subject: z.enum(SUBJECTS as [Subject, ...Subject[]]).optional() })).min(1).max(20),
  scale: z.object({ max: z.number().min(1).max(1000), pass: z.number().min(0).max(1000), bands: z.array(z.object({ label: z.string().min(1).max(10), min: z.number().min(0).max(1000) })).max(20) })
})

/** Edits an exam format: time, sections (positions, type, marks) and the scale. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const key = String(getRouterParam(event, 'key'))
  const body = await readValid(event, Body)
  const sections = [...body.sections].sort((a, b) => a.from - b.from)
  sections.forEach((s, i) => {
    if (s.to < s.from) throw createError({ statusCode: 400, statusMessage: `Section ${i + 1} ends before it starts.` })
    if (i === 0 ? s.from !== 1 : s.from !== sections[i - 1]!.to + 1) throw createError({ statusCode: 400, statusMessage: 'Sections must follow each other from question 1 with no gaps.' })
  })
  const bands = [...body.scale.bands].sort((a, b) => b.min - a.min)
  const [row] = await useDb().update(schema.examTemplates).set({ timeMin: body.timeMin, sections, scale: { ...body.scale, bands }, updatedAt: new Date() }).where(eq(schema.examTemplates.key, key)).returning({ key: schema.examTemplates.key })
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return row
})
