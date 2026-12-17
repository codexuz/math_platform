export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return useDb().select().from(schema.examTemplates)
})
