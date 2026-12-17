import { asc, eq, sql } from 'drizzle-orm'

/** One story with its slides and how many times each slide was seen (to spot where people stop). */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const db = useDb()
  const [story] = await db.select().from(schema.stories).where(eq(schema.stories.id, id))
  if (!story) throw createError({ statusCode: 404, statusMessage: 'No such story' })
  const slides = await db.select({
    id: schema.storySlides.id,
    imageUrl: schema.storySlides.imageUrl,
    caption: schema.storySlides.caption,
    linkUrl: schema.storySlides.linkUrl,
    linkLabel: schema.storySlides.linkLabel,
    durationSec: schema.storySlides.durationSec,
    background: schema.storySlides.background,
    views: sql<number>`(select count(*)::int from events e where e.type = 'story_view' and e.ref_id = story_slides.id)`,
    clicks: sql<number>`(select count(*)::int from events e where e.type = 'story_click' and e.ref_id = story_slides.id)`
  }).from(schema.storySlides).where(eq(schema.storySlides.storyId, id)).orderBy(asc(schema.storySlides.position), asc(schema.storySlides.id))
  return { ...story, slides }
})
