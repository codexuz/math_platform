/** Adds a child's profile. It has no way to sign in by itself. */
export default defineEventHandler(async (event) => {
  const { id } = await requireParent(event)
  return { id: await addChild(id, await readValid(event, ChildBody)) }
})
