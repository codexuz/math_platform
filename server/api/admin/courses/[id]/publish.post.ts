import { eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ lessons: z.boolean() })

/** Publishes the course and, when asked, every hidden step in it that is ready. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { lessons } = await readValid(event, Body)
  const steps = await builderSteps({ courseId: id })
  const ready = lessons ? steps.filter(s => s.status === 'draft' && !stepGap(s, steps.filter(x => x.unitId === s.unitId))).map(s => s.id) : []
  if (!ready.length && !steps.some(s => s.status === 'published')) throw createError({ statusCode: 400, statusMessage: 'Show at least one lesson to learners first.' })
  await publishSteps(ready)
  await useDb().update(schema.courses).set({ status: 'published' }).where(eq(schema.courses.id, id))
  return { shown: ready.length }
})
