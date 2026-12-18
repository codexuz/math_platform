/** Adds a daily task. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readValid(event, QuestDefBody)
  const [row] = await useDb().insert(schema.questDefs).values(body).returning({ id: schema.questDefs.id })
  return row
})
