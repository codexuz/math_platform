export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readValid(event, TestBody)
  await assertTest(body)
  const [row] = await useDb().insert(schema.tests).values(body).returning({ id: schema.tests.id })
  return row
})
