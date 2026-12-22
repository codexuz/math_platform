import { eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ lecture: z.boolean(), exercises: z.boolean(), questions: z.number().int().min(0).max(20), instructions: z.string().trim().max(2000) })
  .refine(b => b.lecture || b.exercises || b.questions > 0, 'Choose what to write.')

/** Writes into one step with AI, in the background. It adds to what is there. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { instructions, ...ask } = await readValid(event, Body)
  await providerConfig()
  const [step] = await useDb().select({ courseId: schema.lessons.courseId, kind: schema.lessons.kind }).from(schema.lessons).where(eq(schema.lessons.id, id))
  if (!step) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  if (step.kind === 'review') throw createError({ statusCode: 400, statusMessage: 'A review repeats the lessons of its unit; there is nothing to write.' })
  const job = await enqueue('ai.course', { courseId: step.courseId, steps: [{ id, ...ask }], instructions: instructions || undefined }, user.id)
  return { jobId: job.id }
})
