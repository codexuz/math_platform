import { eq, sql } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ title: z.string().trim().min(1).max(160), section: z.string().trim().max(120).nullable().optional() })

/** Adds a draft lesson at the end of the course. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const courseId = idParam(getRouterParam(event, 'id'))
  const body = await readValid(event, Body)
  const db = useDb()
  const [{ next } = { next: 0 }] = await db.select({ next: sql<number>`coalesce(max(${schema.lessons.position}) + 1, 0)::int` }).from(schema.lessons).where(eq(schema.lessons.courseId, courseId))
  const [row] = await db.insert(schema.lessons).values({ courseId, title: { uz: body.title }, section: body.section || null, position: next }).returning({ id: schema.lessons.id })
  return row
})
