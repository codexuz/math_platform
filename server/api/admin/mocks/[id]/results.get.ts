import { desc, eq, sql } from 'drizzle-orm'

const MAX_ROWS = 300

/** How learners did in a mock test: each one's best and last try, and the questions missed most. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const db = useDb()
  const a = schema.mockAttempts
  const done = sql`${a.mockId} = ${id} and ${a.finishedAt} is not null`
  const best = sql<number>`max((${a.score}->>'scaled')::float)`
  const [[about], rows, missed] = await Promise.all([
    builderMocks({ id }),
    db.select({
      userId: a.userId, name: schema.users.name, grade: schema.users.grade, tries: sql<number>`count(*)::int`, best, last: sql<string>`max(${a.finishedAt})`,
      seconds: sql<number>`(array_agg(extract(epoch from least(${a.finishedAt}, ${a.deadlineAt}) - ${a.startedAt}) order by (${a.score}->>'scaled')::float desc))[1]::int`
    }).from(a).innerJoin(schema.users, eq(schema.users.id, a.userId)).where(done).groupBy(a.userId, schema.users.id).orderBy(desc(best), schema.users.name).limit(MAX_ROWS),
    // A question left empty is missed too: it is counted in every try that asked it.
    db.execute<{ id: number, stem: string | null, answers: number, wrong: number }>(sql`
      select q.id, q.content->'uz'->>'stem' as stem, count(*)::int as answers, (count(*) filter (where not coalesce(x.correct, false)))::int as wrong
      from mock_attempts t cross join lateral unnest(t.question_ids) as asked(id)
      join mock_questions q on q.id = asked.id
      left join mock_answers x on x.attempt_id = t.id and x.question_id = q.id
      where t.mock_id = ${id} and t.finished_at is not null
      group by q.id having count(*) >= 3 and count(*) filter (where not coalesce(x.correct, false)) > 0
      order by avg(case when coalesce(x.correct, false) then 0 else 1 end) desc, count(*) desc limit 10`)
  ])
  if (!about) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return {
    learners: about.learners, percent: about.percent,
    rows: rows.map(r => ({ ...r, last: new Date(r.last).toISOString() })),
    missed: missed.map(q => ({ ...q, stem: q.stem ?? '' }))
  }
})
