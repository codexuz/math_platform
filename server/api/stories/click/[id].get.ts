import { eq } from 'drizzle-orm'

/** A tap on a story slide's button: counted, then sent on to its link. With `count` it is only counted: the app opens its own screens itself. */
export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const [slide] = Number.isInteger(id) && id > 0
    ? await useDb().select({ url: schema.storySlides.linkUrl }).from(schema.storySlides).where(eq(schema.storySlides.id, id))
    : []
  if (!slide?.url || !isStoryLink(slide.url)) throw createError({ statusCode: 404, statusMessage: 'No such link' })
  setHeader(event, 'cache-control', 'no-store')
  try {
    limit(`storyclick:${visitorId(event)}:${id}`, 3, 60_000)
    await track(event, 'story_click', { refId: id })
  } catch {
    // counted enough
  }
  if (getQuery(event).count) return { ok: true }
  return sendRedirect(event, slide.url, 302)
})
