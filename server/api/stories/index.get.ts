import { and, asc, eq, gt, inArray, isNull, lt, or, sql } from 'drizzle-orm'

/**
 * The published stories for the student (their exam's and everyone's), in the language asked for,
 * with the slides they have already seen. Signed-out visitors keep their seen slides in the browser.
 */
export default defineEventHandler(async (event) => {
  const lang = String(getQuery(event).lang || 'uz')
  const session = await getUserSession(event).catch(() => null)
  const userId = session?.user?.id ?? null
  const exam = userId ? await userExam(userId) : null
  const now = new Date()
  const s = schema.stories
  const db = useDb()
  const stories = await db.select().from(s).where(and(
    eq(s.status, 'published'),
    or(isNull(s.startsAt), lt(s.startsAt, now)),
    or(isNull(s.endsAt), gt(s.endsAt, now)),
    exam ? sql`(cardinality(${s.exams}) = 0 or ${exam} = any(${s.exams}))` : sql`cardinality(${s.exams}) = 0`
  )).orderBy(asc(s.position), asc(s.id))
  if (!stories.length) return { stories: [], seen: [] }
  const slides = await db.select().from(schema.storySlides)
    .where(inArray(schema.storySlides.storyId, stories.map(x => x.id)))
    .orderBy(asc(schema.storySlides.position), asc(schema.storySlides.id))
  const seen = userId
    ? (await db.select({ id: schema.storySeen.slideId }).from(schema.storySeen)
        .where(and(eq(schema.storySeen.userId, userId), inArray(schema.storySeen.slideId, slides.map(x => x.id))))).map(r => r.id)
    : []
  const list: StoryView[] = stories.map(st => ({
    id: st.id,
    title: pickLang(st.title, lang),
    coverUrl: st.coverUrl,
    slides: slides.filter(sl => sl.storyId === st.id).map(sl => ({
      id: sl.id,
      imageUrl: sl.imageUrl,
      caption: sl.caption ? pickLang(sl.caption, lang) || null : null,
      linkUrl: sl.linkUrl,
      linkLabel: sl.linkLabel ? pickLang(sl.linkLabel, lang) || null : null,
      durationSec: sl.durationSec,
      background: sl.background
    }))
  })).filter(st => st.slides.length)
  setHeader(event, 'cache-control', 'private, no-store')
  return { stories: list, seen }
})
