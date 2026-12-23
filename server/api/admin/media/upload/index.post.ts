import { randomUUID } from 'node:crypto'
import { z } from 'zod'

const Body = z.object({
  kind: z.enum(['video', 'file']),
  name: z.string().max(300).default('file'),
  size: z.number().int().positive(),
  /** The file's first bytes, base64: they tell what it is. */
  head: z.string().max(200),
  /** A video's length, read by the admin's browser before uploading. */
  duration: z.number().min(0).max(24 * 3600).nullish()
})

/**
 * Starts uploading a lesson video (MP4, MOV or WebM, up to 4 GB) or file (PDF, Word, Excel,
 * PowerPoint, up to 100 MB). The parts then go to /upload/<id>/<number>, and /upload/<id>/done
 * adds the file to the library.
 */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const body = await readValid(event, Body)
  if (body.size > MEDIA_LIMITS[body.kind]) throw createError({ statusCode: 413, statusMessage: body.kind === 'video' ? 'Videos can be 4 GB at most.' : 'Files can be 100 MB at most.' })
  const name = cleanName(body.name)
  const { mime } = sniffUpload(body.kind, Buffer.from(body.head, 'base64'), name)
  const id = randomUUID().replace(/-/g, '')
  const key = mediaKey(body.kind, id)
  const storeId = await mediaStore().startParts(`${key}/main`, mime)
  try {
    await useDb().insert(schema.mediaUploads).values({
      id, kind: body.kind, key, mime, name, size: body.size, storeId, createdBy: user.id,
      durationSec: body.kind === 'video' && body.duration ? Math.round(body.duration * 10) / 10 : null
    })
  } catch (e) {
    await mediaStore().cancelParts(`${key}/main`, storeId).catch(() => {})
    throw e
  }
  return { id, partBytes: PART_BYTES, parts: partCount(body.size) }
})
