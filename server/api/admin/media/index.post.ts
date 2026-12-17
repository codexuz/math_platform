import { randomUUID } from 'node:crypto'

/**
 * Uploads a picture (PNG, JPEG, GIF, WebP, SVG; up to 10 MB) or a sound (MP3, M4A, OGG, WAV, WebM,
 * FLAC; up to 40 MB) as the multipart field `file`. The type is read from the file itself. The file
 * is usable at once; a background job then makes the WebP copies or reads the sound's length.
 */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const len = Number(getRequestHeader(event, 'content-length') ?? 0)
  if (len > MEDIA_LIMITS.audio + 1024 * 64) throw createError({ statusCode: 413, statusMessage: 'The file is too large (40 MB at most).' })
  const parts = await readMultipartFormData(event)
  const file = parts?.find(p => p.name === 'file' && p.filename !== undefined)
  if (!file?.data.length) throw createError({ statusCode: 400, statusMessage: 'Choose a file to upload.' })
  const kind = sniffMedia(file.data)
  if (!kind) throw createError({ statusCode: 415, statusMessage: 'Only pictures (PNG, JPEG, GIF, WebP, SVG) and sounds (MP3, M4A, OGG, WAV, WebM, FLAC) can be uploaded.' })
  if (file.data.length > MEDIA_LIMITS[kind.kind]) throw createError({ statusCode: 413, statusMessage: `The file is too large (${MEDIA_LIMITS[kind.kind] / 1024 / 1024} MB at most for ${kind.kind === 'image' ? 'pictures' : 'sounds'}).` })
  const key = mediaKey(kind.kind, randomUUID().replace(/-/g, ''))
  await mediaStore().put(`${key}/original`, file.data, kind.mime)
  const [row] = await useDb().insert(schema.media).values({
    kind: kind.kind, key, mime: kind.mime, size: file.data.length, name: cleanName(file.filename), createdBy: user.id
  }).returning()
  // Usable at once (the original is served) even if the job cannot be queued right now.
  const job = await enqueue('media.process', { mediaId: row!.id }, user.id).catch((e) => {
    console.error('[media] could not queue processing:', e instanceof Error ? e.message : e)
    return null
  })
  return { ...mediaView(row!), jobId: job?.id ?? null }
})
