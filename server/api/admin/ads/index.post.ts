/** A new house ad. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readValid(event, AdBody)
  assertAd(body)
  const [row] = await useDb().insert(schema.ads).values(body).returning()
  return row
})
