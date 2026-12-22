/**
 * Starter stories for the home page: study tips and the app's own sections, with pictures of Böta
 * (public/img/stories). Added once, and only when there are no stories yet.
 */
import { eq, sql } from 'drizzle-orm'
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import * as s from '../../server/database/schema'

const SEEDED = 'seed.stories'

type L = { uz: string, ru: string, en: string }
interface Slide { image: string, background: string, caption: L, link?: string, label?: L, sec?: number }
interface Story { title: L, cover: string, slides: Slide[] }

const STORIES: Story[] = [
  {
    title: { uz: 'Maslahatlar', ru: 'Советы', en: 'Tips' },
    cover: '/img/stories/tips-cover.webp',
    slides: [
      {
        image: '/img/stories/tips.webp',
        background: '#D9EFF5',
        caption: { uz: 'Avval oson savollarni yeching, qiyinlariga keyin qayting.', ru: 'Сначала решите лёгкие вопросы, к трудным вернитесь потом.', en: 'Answer the easy questions first and come back to the hard ones.' },
        sec: 6
      },
      {
        image: '/img/stories/tips.webp',
        background: '#D9EFF5',
        caption: { uz: 'Soatga qarab turing: bitta savolga juda ko‘p vaqt ketkazmang.', ru: 'Следите за временем: не тратьте слишком много на один вопрос.', en: 'Watch the clock: do not spend too long on one question.' },
        link: '/app/practice',
        label: { uz: 'Test yechish', ru: 'Решить тест', en: 'Take a test' },
        sec: 6
      }
    ]
  },
  {
    title: { uz: 'Xatolar', ru: 'Ошибки', en: 'Mistakes' },
    cover: '/img/stories/mistakes-cover.webp',
    slides: [{
      image: '/img/stories/mistakes.webp',
      background: '#E7C59C',
      caption: { uz: 'Har bir xato — yangi bilim. Noto‘g‘ri yechilgan savollarni qayta ishlang.', ru: 'Каждая ошибка — новое знание. Прорешайте неверные ответы ещё раз.', en: 'Every mistake teaches something. Work through the questions you got wrong.' },
      link: '/app/mistakes',
      label: { uz: 'Xatolarni ko‘rish', ru: 'Мои ошибки', en: 'My mistakes' }
    }]
  },
  {
    title: { uz: 'Bellashuv', ru: 'Соревнования', en: 'Contests' },
    cover: '/img/stories/contest-cover.webp',
    slides: [{
      image: '/img/stories/contest.webp',
      background: '#C9C7EE',
      caption: { uz: 'Do‘stlaring bilan bellash: PIN kod bilan xona oching yoki duelga chiqing.', ru: 'Соревнуйтесь с друзьями: откройте комнату по PIN-коду или выйдите на дуэль.', en: 'Play against friends: open a room with a PIN or start a duel.' },
      link: '/app/contests',
      label: { uz: 'Bellashish', ru: 'Играть', en: 'Play' }
    }]
  },
  {
    title: { uz: 'Har kuni', ru: 'Каждый день', en: 'Every day' },
    cover: '/img/stories/daily-cover.webp',
    slides: [{
      image: '/img/stories/daily.webp',
      background: '#D9EFC8',
      caption: { uz: 'Kuniga 10 daqiqa mashq — seriyangizni uzmang!', ru: '10 минут практики в день — не прерывайте серию!', en: 'Ten minutes of practice a day keeps your streak going.' },
      link: '/app/topics',
      label: { uz: 'Mashq qilish', ru: 'Тренироваться', en: 'Practise' }
    }]
  }
]

/**
 * Adds the starter stories once. A row in `settings` records that it was done, so stories the admin
 * deleted do not come back when the container restarts (the seed runs on every start).
 */
export async function seedStories(db: PostgresJsDatabase<typeof s>) {
  const [done] = await db.select({ key: s.settings.key }).from(s.settings).where(eq(s.settings.key, SEEDED))
  if (done) return 0
  await db.insert(s.settings).values({ key: SEEDED, value: { at: new Date().toISOString() } }).onConflictDoNothing()
  const [{ n } = { n: 0 }] = await db.select({ n: sql<number>`count(*)::int` }).from(s.stories)
  if (n > 0) return 0
  for (const [i, st] of STORIES.entries()) {
    const [row] = await db.insert(s.stories).values({ title: st.title, coverUrl: st.cover, status: 'published', position: i }).returning({ id: s.stories.id })
    await db.insert(s.storySlides).values(st.slides.map((sl, j) => ({
      storyId: row!.id,
      position: j,
      imageUrl: sl.image,
      background: sl.background,
      caption: sl.caption,
      linkUrl: sl.link ?? null,
      linkLabel: sl.label ?? null,
      durationSec: sl.sec ?? 5
    })))
  }
  return STORIES.length
}
