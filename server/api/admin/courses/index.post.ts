import { sql } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ title: LocText(120), subject: Subject, emoji: z.string().trim().max(16).nullish() })

/** Adds a draft course with its first level, ready to build. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { title, subject, emoji } = await readValid(event, Body)
  return useDb().transaction(async (tx) => {
    const [{ next } = { next: 0 }] = await tx.select({ next: sql<number>`coalesce(max(${schema.courses.position}) + 1, 0)::int` }).from(schema.courses)
    const [row] = await tx.insert(schema.courses).values({ slug: await freeSlug(title.uz, tx), subject, title, emoji: emoji || null, position: next }).returning({ id: schema.courses.id })
    await tx.insert(schema.courseLevels).values({ courseId: row!.id, ...firstLevel(subject) })
    return row
  })
})
