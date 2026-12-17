import { z } from 'zod'

const Body = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('tests.generate'),
    data: z.object({
      exam: z.string().min(1).max(10),
      count: z.number().int().min(1).max(50),
      title: z.string().trim().min(1).max(100),
      kind: z.enum(['mock', 'predicted']).default('mock'),
      publish: z.boolean().default(false)
    })
  }),
  z.object({
    type: z.literal('questions.import'),
    data: z.object({ items: z.array(z.unknown()).min(1).max(5000), status: z.enum(['draft', 'published']).optional() })
  })
])

/** Starts a background job: generate test variants, or import a batch of questions. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const body = await readValid(event, Body)
  if (body.type === 'tests.generate') await getTemplate(body.data.exam)
  const job = await enqueue(body.type, body.data, user.id)
  return { id: job.id, status: job.status }
})
