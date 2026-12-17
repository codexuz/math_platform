import { sql } from 'drizzle-orm'

/** A new story with its slides; it goes after the others. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readValid(event, StoryBody)
  return useDb().transaction(async (tx) => {
    const [{ next } = { next: 0 }] = await tx.select({ next: sql<number>`coalesce(max(${schema.stories.position}) + 1, 0)::int` }).from(schema.stories)
    const { slides, ...story } = body
    const [row] = await tx.insert(schema.stories).values({ ...story, position: next }).returning()
    if (slides.length) await tx.insert(schema.storySlides).values(slides.map(({ id: _id, ...sl }, i) => ({ ...sl, storyId: row!.id, position: i })))
    return row
  })
})
