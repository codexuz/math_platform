/** Stories: round covers on the home page that open full-screen slides, as on Instagram. */

export interface StorySlideView {
  id: number
  imageUrl: string
  caption: string | null
  linkUrl: string | null
  linkLabel: string | null
  durationSec: number
  background: string
}

export interface StoryView {
  id: number
  title: string
  coverUrl: string
  slides: StorySlideView[]
}

/** A link a story slide may open: a web page, or a page of this app (/app/…). */
export const isStoryLink = (v: string) => /^https?:\/\/[^\s]+$/i.test(v) || /^\/(?!\/)[\w\-./?=&%#]*$/.test(v)

export const STORY_MIN_SEC = 3
export const STORY_MAX_SEC = 15

/** Stories with every slide seen go last; the order is kept otherwise. */
export function seenLast<T extends { slides: { id: number }[] }>(stories: T[], seen: Set<number>): T[] {
  const done = (s: T) => s.slides.length > 0 && s.slides.every(sl => seen.has(sl.id))
  return [...stories.filter(s => !done(s)), ...stories.filter(done)]
}
