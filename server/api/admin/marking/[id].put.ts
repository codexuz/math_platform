import { z } from 'zod'

const Body = z.object({
  marks: z.array(z.object({ questionId: z.number().int().positive(), percent: z.number().int().min(0).max(100), feedback: z.string().trim().max(2000).transform(v => v || null) })).max(LESSON_PROBLEMS_MAX),
  feedback: z.string().trim().max(2000).transform(v => v || null)
})

/** A teacher's marks for the written answers of a try, and a word about the whole of it. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { marks, feedback } = await readValid(event, Body)
  return markWritten(id, marks.map(m => ({ questionId: m.questionId, share: m.percent / 100, feedback: m.feedback })), feedback)
})
