import { sql } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ days: z.coerce.number().int().refine(n => [7, 30, 90].includes(n)).default(30) })

/** A day in Tashkent time, as SQL. */
const dayOf = (col: string) => sql.raw(`(${col} at time zone 'Asia/Tashkent')::date`)

type Rows<T> = T[]
const num = (v: unknown) => Number(v ?? 0)

/**
 * The admin statistics for the last 7, 30 or 90 days: people (visitors, active students, sign-ups),
 * learning (answers, tests taken), pages, devices, AI calls, ads and stories. Each daily series
 * covers twice the period, so the page can compare with the period before.
 */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { days } = queryValid(event, Query)
  const db = useDb()
  const q = async <T>(s: ReturnType<typeof sql>) => (await db.execute(s)) as unknown as Rows<T>
  const today = tashkentDay()
  const from = addDays(today, -(2 * days - 1))
  const start = addDays(today, -(days - 1))
  const since = sql`(${from}::date::timestamp at time zone 'Asia/Tashkent')`
  const periodSince = sql`(${start}::date::timestamp at time zone 'Asia/Tashkent')`

  const [events, activity, signups, attempts, ai] = await Promise.all([
    q<{ day: string, type: string, n: number, visitors: number }>(sql`
      select ${dayOf('created_at')}::text as day, type, count(*)::int n, count(distinct visitor)::int visitors
      from events where created_at >= ${since} group by 1, 2`),
    q<{ day: string, active: number, answers: number, correct: number, seconds: number }>(sql`
      select day::text, count(*)::int active, sum(solved)::int answers, sum(correct)::int correct, sum(seconds)::int seconds
      from activity where day >= ${from}::date group by 1`),
    q<{ day: string, n: number }>(sql`
      select ${dayOf('created_at')}::text as day, count(*)::int n from users where created_at >= ${since} group by 1`),
    q<{ day: string, n: number }>(sql`
      select ${dayOf('finished_at')}::text as day, count(*)::int n from (select finished_at from attempts union all select finished_at from mock_attempts) a where finished_at >= ${since} group by 1`),
    q<{ day: string, n: number, tokens: number }>(sql`
      select ${dayOf('created_at')}::text as day, count(*)::int n, sum(input_tokens + output_tokens)::int tokens
      from ai_usage where created_at >= ${since} group by 1`)
  ])

  // One row per day, oldest first, with every daily figure.
  const series = Array.from({ length: 2 * days }, (_, i) => {
    const day = addDays(from, i)
    const ev = (type: string) => events.find(e => e.day === day && e.type === type)
    const act = activity.find(a => a.day === day)
    return {
      day,
      pageViews: num(ev('page_view')?.n),
      visitors: num(ev('page_view')?.visitors),
      active: num(act?.active),
      answers: num(act?.answers),
      correct: num(act?.correct),
      minutes: Math.round(num(act?.seconds) / 60),
      signups: num(signups.find(s => s.day === day)?.n),
      tests: num(attempts.find(s => s.day === day)?.n),
      ai: num(ai.find(s => s.day === day)?.n),
      adViews: num(ev('ad_view')?.n),
      adClicks: num(ev('ad_click')?.n),
      storyViews: num(ev('story_view')?.n)
    }
  })

  /** Distinct people seen in a window: an activity row or a signed-in page view. */
  const activeSince = (n: number) => sql`
    select count(distinct u)::int n from (
      select user_id u from activity where day > ${addDays(today, -n)}::date
      union select user_id from events where user_id is not null and created_at >= (${addDays(today, -(n - 1))}::date::timestamp at time zone 'Asia/Tashkent')
    ) x`
  const distinctVisitors = (a: ReturnType<typeof sql>, b?: ReturnType<typeof sql>) => sql`
    select count(distinct visitor)::int n from events where type = 'page_view' and created_at >= ${a} ${b ? sql`and created_at < ${b}` : sql``}`

  const [[dau], [wau], [mau], [visitorsNow], [visitorsBefore], [returning], users, devices, langs, pages, modes, aiFeatures, aiModels, ads, stories] = await Promise.all([
    q<{ n: number }>(activeSince(1)),
    q<{ n: number }>(activeSince(7)),
    q<{ n: number }>(activeSince(30)),
    q<{ n: number }>(distinctVisitors(periodSince)),
    q<{ n: number }>(distinctVisitors(since, periodSince)),
    q<{ n: number }>(sql`
      select count(*)::int n from (select visitor from events where type = 'page_view' and created_at >= ${periodSince}
      group by visitor having count(distinct ${dayOf('created_at')}) > 1) x`),
    q<{ role: string, n: number }>(sql`select role, count(*)::int n from users group by 1`),
    q<{ device: string, n: number }>(sql`
      select device, count(distinct visitor)::int n from events where type = 'page_view' and created_at >= ${periodSince} group by 1 order by 2 desc`),
    q<{ lang: string | null, n: number }>(sql`
      select lang, count(distinct visitor)::int n from events where type = 'page_view' and created_at >= ${periodSince} group by 1 order by 2 desc`),
    q<{ path: string, views: number, visitors: number }>(sql`
      select path, count(*)::int views, count(distinct visitor)::int visitors from events
      where type = 'page_view' and created_at >= ${periodSince} group by 1 order by 2 desc limit 12`),
    q<{ mode: string, n: number, avg: number | null }>(sql`
      select mode, count(*)::int n, avg(case when array_length(question_ids, 1) > 0 then correct::float / array_length(question_ids, 1) end) avg
      from (select mode, question_ids, correct, finished_at from attempts union all select 'mock', question_ids, correct, finished_at from mock_attempts) a
      where finished_at >= ${periodSince} group by 1 order by 2 desc`),
    q<{ feature: string, calls: number, failed: number, tokens: number, ms: number }>(sql`
      select feature, count(*)::int calls, count(*) filter (where not ok)::int failed, sum(input_tokens + output_tokens)::int tokens, avg(ms)::int ms
      from ai_usage where created_at >= ${periodSince} group by 1 order by 2 desc`),
    q<{ provider: string, model: string, calls: number, tokens: number }>(sql`
      select provider, model, count(*)::int calls, sum(input_tokens + output_tokens)::int tokens
      from ai_usage where created_at >= ${periodSince} group by 1, 2 order by 3 desc limit 8`),
    q<{ id: number, name: string, format: string, views: number, clicks: number }>(sql`
      select a.id, a.name, a.format,
        count(*) filter (where e.type = 'ad_view')::int views, count(*) filter (where e.type = 'ad_click')::int clicks
      from events e join ads a on a.id = e.ref_id
      where e.type in ('ad_view', 'ad_click') and e.created_at >= ${periodSince}
      group by a.id order by views desc limit 10`),
    q<{ id: number, title: Localized, views: number, viewers: number, clicks: number }>(sql`
      select s.id, s.title,
        count(*) filter (where e.type = 'story_view')::int views,
        count(distinct e.visitor) filter (where e.type = 'story_view')::int viewers,
        count(*) filter (where e.type = 'story_click')::int clicks
      from events e join story_slides sl on sl.id = e.ref_id join stories s on s.id = sl.story_id
      where e.type in ('story_view', 'story_click') and e.created_at >= ${periodSince}
      group by s.id order by views desc limit 10`)
  ])

  return {
    days,
    today,
    series,
    people: {
      dau: num(dau?.n),
      wau: num(wau?.n),
      mau: num(mau?.n),
      visitors: num(visitorsNow?.n),
      visitorsBefore: num(visitorsBefore?.n),
      returning: num(returning?.n),
      users: Object.fromEntries(users.map(u => [u.role, num(u.n)])) as Record<string, number>
    },
    devices: devices.map(d => ({ key: d.device, n: num(d.n) })),
    langs: langs.map(d => ({ key: d.lang ?? '—', n: num(d.n) })),
    pages: pages.map(p => ({ path: p.path, views: num(p.views), visitors: num(p.visitors) })),
    modes: modes.map(m => ({ mode: m.mode, n: num(m.n), avg: m.avg === null ? null : Number(m.avg) })),
    ai: {
      features: aiFeatures.map(f => ({ ...f, calls: num(f.calls), failed: num(f.failed), tokens: num(f.tokens), ms: num(f.ms) })),
      models: aiModels.map(m => ({ ...m, calls: num(m.calls), tokens: num(m.tokens) }))
    },
    ads: ads.map(a => ({ ...a, views: num(a.views), clicks: num(a.clicks) })),
    stories: stories.map(s => ({ ...s, views: num(s.views), viewers: num(s.viewers), clicks: num(s.clicks) }))
  }
})
