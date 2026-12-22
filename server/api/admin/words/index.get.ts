/** Every word the language courses share. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return allWords()
})
