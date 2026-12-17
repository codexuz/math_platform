import { randomUUID } from 'node:crypto'
import { eq } from 'drizzle-orm'

export type MediaRow = typeof schema.media.$inferSelect

/** What the admin pages get for an upload: its addresses on this site and its facts. */
export function mediaView(m: MediaRow) {
  return {
    id: m.id, kind: m.kind, name: m.name, mime: m.mime, size: m.size, status: m.status,
    width: m.width, height: m.height, durationSec: m.durationSec,
    originalSize: m.originalSize,
    url: `/media/${m.key}`,
    thumbUrl: m.kind === 'image' && m.variants.thumb ? `/media/${m.key}/thumb` : null,
    createdAt: m.createdAt.toISOString()
  }
}

// Ready rows never change, so the file route keeps a few hundred of them in memory.
const cache = new Map<string, MediaRow>()
export async function mediaByKey(key: string) {
  const hit = cache.get(key)
  if (hit) return hit
  const [m] = await useDb().select().from(schema.media).where(eq(schema.media.key, key))
  if (m?.status === 'ready') {
    if (cache.size > 500) cache.delete(cache.keys().next().value!)
    cache.set(key, m)
  }
  return m ?? null
}
export const forgetMedia = (key: string) => cache.delete(key)

/**
 * Saves an uploaded file: checks what it really is and its size, compresses pictures, stores it
 * and adds its row. Sounds then get their length from a background job. Throws 413/415 errors.
 */
export async function saveUpload(data: Uint8Array, filename: string | undefined, userId: number | null, only?: MediaKind) {
  const kind = sniffMedia(data)
  if (!kind || (only && kind.kind !== only)) {
    throw createError({ statusCode: 415, statusMessage: only === 'image' || kind?.kind === 'image' ? 'Only pictures (PNG, JPEG, GIF, WebP, SVG) can be uploaded here.' : 'Only pictures (PNG, JPEG, GIF, WebP, SVG) and sounds (MP3, M4A, OGG, WAV, WebM, FLAC) can be uploaded.' })
  }
  if (data.length > MEDIA_LIMITS[kind.kind]) throw createError({ statusCode: 413, statusMessage: `The file is too large (${MEDIA_LIMITS[kind.kind] / 1024 / 1024} MB at most for ${kind.kind === 'image' ? 'pictures' : 'sounds'}).` })
  const key = mediaKey(kind.kind, randomUUID().replace(/-/g, ''))
  const store = mediaStore()
  let row: MediaRow
  if (kind.kind === 'image') {
    const { main, thumb } = await compressImage(data, kind.mime).catch(() => {
      throw createError({ statusCode: 415, statusMessage: 'This picture could not be read.' })
    })
    await store.put(`${key}/main`, main.data, main.mime)
    if (thumb) await store.put(`${key}/thumb`, thumb.data, thumb.mime)
    ;[row] = await useDb().insert(schema.media).values({
      kind: 'image', key, mime: main.mime, size: main.data.length, originalSize: data.length, name: cleanName(filename),
      width: main.width, height: main.height, variants: thumb ? { thumb: thumb.mime } : {}, status: 'ready', createdBy: userId
    }).returning() as [MediaRow]
  } else {
    await store.put(`${key}/main`, data, kind.mime)
    ;[row] = await useDb().insert(schema.media).values({
      kind: 'audio', key, mime: kind.mime, size: data.length, originalSize: data.length, name: cleanName(filename), createdBy: userId
    }).returning() as [MediaRow]
    // The recording is usable at once; its length follows.
    await enqueue('media.process', { mediaId: row.id }, userId).catch((e) => {
      console.error('[media] could not queue processing:', e instanceof Error ? e.message : e)
    })
  }
  return row
}
