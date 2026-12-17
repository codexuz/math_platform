import { sql } from 'drizzle-orm'

/** Every story with its slide count and how it is watched (all time). */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const rows = await useDb().execute(sql`
    select s.id, s.title, s.cover_url "coverUrl", s.status, s.exams, s.position, s.starts_at "startsAt", s.ends_at "endsAt",
      (select count(*)::int from story_slides sl where sl.story_id = s.id) slides,
      (select count(*)::int from events e join story_slides sl on sl.id = e.ref_id where e.type = 'story_view' and sl.story_id = s.id) views,
      (select count(distinct e.visitor)::int from events e join story_slides sl on sl.id = e.ref_id where e.type = 'story_view' and sl.story_id = s.id) viewers,
      (select count(*)::int from events e join story_slides sl on sl.id = e.ref_id where e.type = 'story_click' and sl.story_id = s.id) clicks
    from stories s order by s.position, s.id`)
  return rows
})
