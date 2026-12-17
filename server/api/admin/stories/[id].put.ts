import { and, eq, inArray, notInArray } from 'drizzle-orm'

/**
 * Saves a story and its slides in the order given. Slides sent with their id are updated (so who
 * saw them stays known), new ones are added, and slides left out are deleted.
 */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { slides, ...story } = await readValid(event, StoryBody)
  return useDb().transaction(async (tx) => {
    const [row] = await tx.update(schema.stories).set({ ...story, updatedAt: new Date() }).where(eq(schema.stories.id, id)).returning()
    if (!row) throw createError({ statusCode: 404, statusMessage: 'No such story' })
    const own = (await tx.select({ id: schema.storySlides.id }).from(schema.storySlides).where(eq(schema.storySlides.storyId, id))).map(r => r.id)
    const keep = slides.map(s => s.id).filter((x): x is number => !!x && own.includes(x))
    await tx.delete(schema.storySlides).where(keep.length
      ? and(eq(schema.storySlides.storyId, id), notInArray(schema.storySlides.id, keep))
      : eq(schema.storySlides.storyId, id))
    for (const [i, { id: slideId, ...sl }] of slides.entries()) {
      if (slideId && keep.includes(slideId)) {
        await tx.update(schema.storySlides).set({ ...sl, position: i }).where(and(eq(schema.storySlides.id, slideId), inArray(schema.storySlides.storyId, [id])))
      } else {
        await tx.insert(schema.storySlides).values({ ...sl, storyId: id, position: i })
      }
    }
    return row
  })
})
