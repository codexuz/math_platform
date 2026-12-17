import { eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ slideId: z.number().int().positive() })

/** A story slide was shown: remembered for the student (its ring turns grey) and counted. */
export default defineEventHandler(async (event) => {
  setResponseStatus(event, 204)
  const body = Body.safeParse(await readBody(event).catch(() => null))
  if (!body.success) return null
  const { slideId } = body.data
  const [slide] = await useDb().select({ id: schema.storySlides.id }).from(schema.storySlides).where(eq(schema.storySlides.id, slideId))
  if (!slide) return null
  const session = await getUserSession(event).catch(() => null)
  if (session?.user?.id) {
    await useDb().insert(schema.storySeen).values({ userId: session.user.id, slideId }).onConflictDoNothing()
  }
  try {
    limit(`storyview:${visitorId(event)}:${slideId}`, 1, 10 * 60_000)
  } catch {
    return null
  }
  await track(event, 'story_view', { refId: slideId })
  return null
})
