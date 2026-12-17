/**
 * Uploads a picture (PNG, JPEG, GIF, WebP, SVG; up to 10 MB) or a sound (MP3, M4A, OGG, WAV, WebM,
 * FLAC; up to 40 MB) as the multipart field `file`. The type is read from the file itself. Pictures
 * are stored compressed (see compressImage).
 */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const len = Number(getRequestHeader(event, 'content-length') ?? 0)
  if (len > MEDIA_LIMITS.audio + 1024 * 64) throw createError({ statusCode: 413, statusMessage: 'The file is too large (40 MB at most).' })
  const parts = await readMultipartFormData(event)
  const file = parts?.find(p => p.name === 'file' && p.filename !== undefined)
  if (!file?.data.length) throw createError({ statusCode: 400, statusMessage: 'Choose a file to upload.' })
  return mediaView(await saveUpload(file.data, file.filename, user.id))
})
