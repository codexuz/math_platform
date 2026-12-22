const MARK = { uz: 'nusxa', ru: 'копия', en: 'copy' } as const

/** A copy of the course to change freely: a draft with lessons and questions of its own. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const file = CourseFile.parse(await courseToFile(idParam(getRouterParam(event, 'id'))))
  file.course.title = Object.fromEntries(Object.entries(file.course.title).filter(([, v]) => v).map(([l, v]) => [l, `${v!.slice(0, 110)} (${MARK[l as Lang]})`])) as Localized
  return courseFromFile(file, user.id)
})
