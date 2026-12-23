/** One part of an upload, as the raw request body. Sending a part again replaces it. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const row = await uploadOf(event, user.id)
  if (!row) throw createError({ statusCode: 404, statusMessage: 'This upload is over. Start again.' })
  const n = Number(getRouterParam(event, 'part'))
  const part = partAt(row.size, n)
  // Checked before reading, so no more than one part is ever held in memory.
  if (!part || Number(getRequestHeader(event, 'content-length')) !== part.length) throw createError({ statusCode: 400, statusMessage: 'Not a part of this upload.' })
  const data = await readRawBody(event, false)
  if (data?.length !== part.length) throw createError({ statusCode: 400, statusMessage: 'The part was cut off.' })
  // The start said what the file is; the bytes that are kept must say the same.
  if (n === 1 && sniffUpload(row.kind, data.subarray(0, 64), row.name).mime !== row.mime) throw createError({ statusCode: 415, statusMessage: 'The file changed while it was uploading.' })
  let tag: string
  try {
    tag = await mediaStore().putPart(`${row.key}/main`, row.storeId, n, part.at, data)
  } catch (e) {
    console.error('[media] part not stored:', e instanceof Error ? e.message : e)
    throw createError({ statusCode: 502, statusMessage: 'The upload did not finish. Try again.' })
  }
  if (!await notePart(row.id, n, tag)) throw createError({ statusCode: 404, statusMessage: 'This upload is over. Start again.' })
  return { ok: true }
})
