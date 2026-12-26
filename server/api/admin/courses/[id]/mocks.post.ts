import { z } from 'zod'

const Body = z.object({ title: LocText(160) })

/** Adds a hidden mock test at the end of a course. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const courseId = idParam(getRouterParam(event, 'id'))
  const { title } = await readValid(event, Body)
  await subjectOf(courseId)
  const [row] = await useDb().insert(schema.mockTests).values({ courseId, title, position: await nextMockPosition(courseId) }).returning({ id: schema.mockTests.id })
  return row
})
