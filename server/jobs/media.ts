import { eq } from 'drizzle-orm'
import { parseBuffer } from 'music-metadata'

/** After a recording is uploaded: reads its length. (Pictures are compressed as they are uploaded.) */
export const mediaProcess = defineJob<{ mediaId: number }>('media.process', async ({ data, progress }) => {
  const db = useDb()
  const [m] = await db.select().from(schema.media).where(eq(schema.media.id, data.mediaId))
  if (!m) throw new Error(`No media #${data.mediaId}`)
  if (m.kind !== 'audio') return { skipped: true }
  const obj = await mediaStore().get(`${m.key}/main`)
  if (!obj) throw new Error('The uploaded file is missing from storage')
  const buf = Buffer.from(await new Response(obj.body).arrayBuffer())
  await progress(50)
  try {
    const meta = await parseBuffer(buf, { mimeType: m.mime, size: buf.length }, { duration: true })
    const durationSec = meta.format.duration ? Math.round(meta.format.duration * 10) / 10 : null
    await db.update(schema.media).set({ durationSec, status: 'ready' }).where(eq(schema.media.id, m.id))
    return { durationSec }
  } catch (e) {
    await db.update(schema.media).set({ status: 'failed' }).where(eq(schema.media.id, m.id))
    throw e
  }
})
