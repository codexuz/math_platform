import { eq } from 'drizzle-orm'

export type MediaRow = typeof schema.media.$inferSelect

/** What the admin pages get for an upload: its addresses on this site and its facts. */
export function mediaView(m: MediaRow) {
  return {
    id: m.id, kind: m.kind, name: m.name, mime: m.mime, size: m.size, status: m.status,
    width: m.width, height: m.height, durationSec: m.durationSec,
    url: `/media/${m.key}`,
    thumbUrl: m.kind === 'image' ? `/media/${m.key}/thumb` : null,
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
