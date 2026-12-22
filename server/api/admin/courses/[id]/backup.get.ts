import { eq } from 'drizzle-orm'

/** The course as a file to keep, or to add on another installation. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const file = await courseToFile(id)
  const [row] = await useDb().select({ slug: schema.courses.slug }).from(schema.courses).where(eq(schema.courses.id, id))
  setHeader(event, 'Content-Type', 'application/json; charset=utf-8')
  setHeader(event, 'Content-Disposition', `attachment; filename="${row!.slug}-${tashkentDay()}.json"`)
  return JSON.stringify(file, null, 1)
})
