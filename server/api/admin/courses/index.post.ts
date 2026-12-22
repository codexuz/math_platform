import { sql } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ title: z.string().trim().min(2).max(120), subject: z.enum(COURSE_SUBJECTS) })

/** Adds a draft course with its first level, ready to build. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { title, subject } = await readValid(event, Body)
  return useDb().transaction(async (tx) => {
    const base = slugify(title) || 'kurs'
    const taken = new Set((await tx.select({ slug: schema.courses.slug }).from(schema.courses)).map(c => c.slug))
    let slug = base
    for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`
    const [{ next } = { next: 0 }] = await tx.select({ next: sql<number>`coalesce(max(${schema.courses.position}) + 1, 0)::int` }).from(schema.courses)
    const [row] = await tx.insert(schema.courses).values({ slug, subject, title: { uz: title }, position: next }).returning({ id: schema.courses.id })
    await tx.insert(schema.courseLevels).values({ courseId: row!.id, ...firstLevel(subject) })
    return row
  })
})
