/** Adds a child's profile. It has no way to sign in by itself. */
export default defineEventHandler(async (event) => {
  const { id } = await requireAccount(event)
  return { id: await addChild(id, await readValid(event, ChildBody)) }
})
