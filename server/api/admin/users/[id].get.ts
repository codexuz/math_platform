import { sql } from 'drizzle-orm'

const num = (v: unknown) => Number(v ?? 0)

/** One user's statistics for the admin: totals, the last 30 days, recent tries and usage. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id < 1) throw createError({ statusCode: 400, statusMessage: 'Bad id' })
  const db = useDb()
  const q = async <T>(s: ReturnType<typeof sql>) => (await db.execute(s)) as unknown as T[]
  const [user] = await q<{ id: number, name: string, phone: string | null, telegram_username: string | null, google_email: string | null, apple: boolean, role: string, grade: number | null, gender: string | null, birth_date: string | null, region: string | null, district: string | null, school: string | null, locale: string, xp: number, coins: number, streak: number, best_streak: number, created_at: string }>(sql`
    select id, name, phone, telegram_username, google_email, apple_sub is not null as apple, role, grade, gender, birth_date::text, region, district, school, locale, xp, coins, streak, best_streak, created_at from users where id = ${id}`)
  if (!user) throw createError({ statusCode: 404, statusMessage: 'No such user' })
  const today = tashkentDay()
  const from = addDays(today, -29)

  const [[totals], days, attempts, [usage], devices, pages, [ai]] = await Promise.all([
    q<{ days: number, answers: number, correct: number, seconds: number }>(sql`
      select count(*)::int days, coalesce(sum(solved), 0)::int answers, coalesce(sum(correct), 0)::int correct, coalesce(sum(seconds), 0)::int seconds
      from activity where user_id = ${id}`),
    q<{ day: string, answers: number, correct: number, seconds: number, xp: number }>(sql`
      select day::text, solved answers, correct, seconds, xp from activity where user_id = ${id} and day >= ${from}::date order by day`),
    q<{ id: number, mode: string, title: Localized | null, total: number, correct: number, scaled: number | null, started_at: string, finished_at: string | null }>(sql`
      select a.id, a.mode, coalesce(x.title, l.title) title, coalesce(array_length(a.question_ids, 1), 0)::int total, a.correct,
        (a.score->>'scaled')::float scaled, a.started_at, a.finished_at
      from attempts a left join lessons l on l.id = a.lesson_id left join exercises x on x.id = a.exercise_id
      where a.user_id = ${id}
      union all
      select a.id, 'mock', m.title, cardinality(a.question_ids), a.correct, (a.score->>'scaled')::float, a.started_at, a.finished_at
      from mock_attempts a join mock_tests m on m.id = a.mock_id where a.user_id = ${id}
      order by started_at desc limit 10`),
    q<{ views: number, first: string | null, last: string | null }>(sql`
      select count(*)::int views, min(created_at) first, max(created_at) last from events where user_id = ${id} and type = 'page_view'`),
    q<{ device: string, n: number }>(sql`
      select device, count(*)::int n from events where user_id = ${id} and type = 'page_view' group by 1 order by 2 desc`),
    q<{ path: string, n: number }>(sql`
      select path, count(*)::int n from events where user_id = ${id} and type = 'page_view' group by 1 order by 2 desc limit 5`),
    q<{ calls: number, tokens: number }>(sql`
      select count(*)::int calls, coalesce(sum(input_tokens + output_tokens), 0)::int tokens from ai_usage where user_id = ${id}`)
  ])

  const byDay = new Map(days.map(d => [d.day, d]))
  return {
    user: { id: user.id, name: user.name, phone: user.phone, telegram: user.telegram_username, google: user.google_email, apple: user.apple, role: user.role, grade: user.grade, gender: user.gender, birthDate: user.birth_date, place: [regionByCode(user.region)?.name.en, user.district, user.school].filter(Boolean).join(' · ') || null, locale: user.locale, xp: user.xp, coins: user.coins, streak: user.streak, bestStreak: user.best_streak, createdAt: new Date(user.created_at).toISOString() },
    totals: {
      activeDays: num(totals?.days),
      answers: num(totals?.answers),
      accuracy: num(totals?.answers) ? num(totals?.correct) / num(totals?.answers) : null,
      minutes: Math.round(num(totals?.seconds) / 60),
      pageViews: num(usage?.views),
      firstSeen: usage?.first ? new Date(usage.first).toISOString() : null,
      lastSeen: usage?.last ? new Date(usage.last).toISOString() : null,
      aiCalls: num(ai?.calls),
      aiTokens: num(ai?.tokens)
    },
    series: Array.from({ length: 30 }, (_, i) => {
      const day = addDays(from, i)
      const d = byDay.get(day)
      return { day, answers: num(d?.answers), correct: num(d?.correct), minutes: Math.round(num(d?.seconds) / 60), xp: num(d?.xp) }
    }),
    attempts: attempts.map(a => ({
      id: a.id, mode: a.mode, title: a.title, total: num(a.total), correct: num(a.correct),
      scaled: a.scaled === null ? null : Number(a.scaled),
      startedAt: new Date(a.started_at).toISOString(), finishedAt: a.finished_at ? new Date(a.finished_at).toISOString() : null
    })),
    devices: devices.map(d => ({ key: d.device, n: num(d.n) })),
    pages: pages.map(p => ({ path: p.path, n: num(p.n) }))
  }
})
