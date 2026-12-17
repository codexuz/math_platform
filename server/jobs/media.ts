import { eq } from 'drizzle-orm'
import sharp from 'sharp'
import { parseBuffer } from 'music-metadata'

/**
 * After an upload: pictures become a WebP no wider than 1600 px plus a 320 px thumbnail (the
 * original is kept); SVG stays as it is; sounds get their length. The media row is then ready.
 */
export const mediaProcess = defineJob<{ mediaId: number }>('media.process', async ({ data, progress }) => {
  const db = useDb()
  const [m] = await db.select().from(schema.media).where(eq(schema.media.id, data.mediaId))
  if (!m) throw new Error(`No media #${data.mediaId}`)
  const store = mediaStore()
  const obj = await store.get(`${m.key}/original`)
  if (!obj) throw new Error('The uploaded file is missing from storage')
  const buf = Buffer.from(await new Response(obj.body).arrayBuffer())
  await progress(20)
  try {
    if (m.kind === 'audio') {
      const meta = await parseBuffer(buf, { mimeType: m.mime, size: buf.length }, { duration: true })
      const durationSec = meta.format.duration ? Math.round(meta.format.duration * 10) / 10 : null
      await db.update(schema.media).set({ durationSec, status: 'ready' }).where(eq(schema.media.id, m.id))
      return { durationSec }
    }
    const img = sharp(buf, { animated: m.mime === 'image/gif' })
    const meta = await img.metadata()
    if (m.mime === 'image/svg+xml') {
      await db.update(schema.media).set({ width: meta.width ?? null, height: meta.height ?? null, status: 'ready' }).where(eq(schema.media.id, m.id))
      return { width: meta.width, height: meta.height }
    }
    const web = await sharp(buf, { animated: m.mime === 'image/gif' }).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true })
    await store.put(`${m.key}/web`, web.data, 'image/webp')
    await progress(70)
    const thumb = await sharp(buf).rotate().resize({ width: 320, height: 320, fit: 'inside', withoutEnlargement: true }).webp({ quality: 75 }).toBuffer()
    await store.put(`${m.key}/thumb`, thumb, 'image/webp')
    await db.update(schema.media).set({
      width: web.info.width, height: web.info.height,
      variants: { web: 'image/webp', thumb: 'image/webp' },
      status: 'ready'
    }).where(eq(schema.media.id, m.id))
    return { width: web.info.width, height: web.info.height, webBytes: web.data.length, originalBytes: buf.length }
  } catch (e) {
    await db.update(schema.media).set({ status: 'failed' }).where(eq(schema.media.id, m.id))
    throw e
  }
})
