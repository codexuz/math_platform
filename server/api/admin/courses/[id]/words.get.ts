/** Every lesson of a language course with its words, to save as a file; and a few words for the sample file. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { course, lang, lessons, pool } = await courseWords(idParam(getRouterParam(event, 'id')))
  const words = new Map(pool.map(w => [w.key, w]))
  return {
    title: course.title.uz, slug: course.slug,
    lessons: lessons.map(l => ({ id: l.id, label: lessonLabel(l.unit, l.lesson, l.titles[0] ?? ''), words: l.keys.flatMap(k => words.get(k) ?? []).filter(w => w.forms[lang]).map(w => wordRow(w, lang)) })) satisfies WordLesson[],
    sample: pool.filter(w => w.forms[lang]).slice(0, 3).map(w => wordRow(w, lang))
  }
})
