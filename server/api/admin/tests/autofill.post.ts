import { z } from 'zod'

const Body = z.object({
  exam: z.string().max(10).default('ms'),
  keep: z.array(z.number().int().min(0)).max(200).default([]),
  /** Only these sections (by their first position); all when absent. */
  sections: z.array(z.number().int().positive()).max(20).optional()
})

/** Suggests questions for the empty positions of a test; see suggestPaper. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { exam, keep, sections } = await readValid(event, Body)
  const out = await suggestPaper(exam, keep, { only: sections })
  return { questionIds: out, questions: await questionSummaries(out.filter(Boolean)) }
})
