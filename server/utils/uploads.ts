/**
 * Lesson videos (up to 4 GB) and files on their way into storage, one small part per request: the
 * app never holds a whole video, a slow line never needs one request to last an hour, and a part
 * that got lost is sent again by itself.
 */
import type { H3Event } from 'h3'
import { and, eq, like, lt, sql } from 'drizzle-orm'

const u = schema.mediaUploads
const STALE_MS = 2 * 24 * 3600_000

/** The admin's own unfinished upload named in the address, or undefined. */
export async function uploadOf(event: H3Event, userId: number) {
  const id = getRouterParam(event, 'id') ?? ''
  const [row] = await useDb().select().from(u).where(and(eq(u.id, id), eq(u.createdBy, userId)))
  return row
}

/** What the first bytes say an upload of this kind is; refused when it is nothing we take. */
export function sniffUpload(kind: 'video' | 'file', head: Uint8Array, name: string) {
  const sniffed = kind === 'video' ? sniffVideo(head) : sniffDocument(head, name)
  if (!sniffed) throw createError({ statusCode: 415, statusMessage: kind === 'video' ? 'Only MP4, MOV and WebM videos can be uploaded.' : 'Only PDF, Word (.docx), Excel (.xlsx) and PowerPoint (.pptx) files can be uploaded.' })
  return sniffed
}

/**
 * Puts the parts together and adds the file to the library. Asked again (the answer to the first
 * time was lost), it answers with the same file.
 */
export async function finishUpload(row: typeof u.$inferSelect) {
  const store = mediaStore()
  const file = `${row.key}/main`
  const tags = Array.from({ length: partCount(row.size) }, (_, i) => row.parts[i + 1])
  const missing = tags.findIndex(t => !t)
  if (missing >= 0) throw createError({ statusCode: 409, statusMessage: `Part ${missing + 1} has not arrived.` })
  try {
    await store.finishParts(file, row.storeId, tags as string[])
  } catch (e) {
    // Put together by an earlier try that did not get to the library: the size below tells.
    console.warn('[media] finishing an upload:', e instanceof Error ? e.message : e)
  }
  if (await store.size(file) !== row.size) throw createError({ statusCode: 502, statusMessage: 'The upload did not finish. Try again.' })
  return useDb().transaction(async (tx) => {
    const [gone] = await tx.delete(u).where(eq(u.id, row.id)).returning({ id: u.id })
    if (!gone) return finishedUpload(row.id)
    const [m] = await tx.insert(schema.media).values({
      kind: row.kind, key: row.key, mime: row.mime, size: row.size, originalSize: row.size, name: row.name,
      durationSec: row.durationSec, status: 'ready', createdBy: row.createdBy
    }).returning()
    return m
  })
}

/** The library's file made from an upload that is over. */
export async function finishedUpload(id: string) {
  if (!/^[0-9a-f]{32}$/.test(id)) return undefined
  const [m] = await useDb().select().from(schema.media).where(like(schema.media.key, `%/${id}`))
  return m
}

/** Forgets an upload and whatever of it was stored. */
export async function dropUpload(row: Pick<typeof u.$inferSelect, 'id' | 'key' | 'storeId'>) {
  const store = mediaStore()
  await store.cancelParts(`${row.key}/main`, row.storeId)
  // Put together but never added to the library.
  await store.remove(`${row.key}/main`)
  await useDb().delete(u).where(eq(u.id, row.id))
}

/** Uploads nobody finished (a closed tab, a lost connection). */
export async function dropStaleUploads() {
  for (const row of await useDb().select().from(u).where(lt(u.createdAt, new Date(Date.now() - STALE_MS)))) {
    await dropUpload(row).catch(e => console.warn('[media] stale upload:', e instanceof Error ? e.message : e))
  }
}

/** Notes a stored part. One statement, so parts that arrive together are all kept. */
export async function notePart(id: string, n: number, tag: string) {
  const [row] = await useDb().update(u).set({ parts: sql`${u.parts} || jsonb_build_object(${String(n)}::text, ${tag}::text)` }).where(eq(u.id, id)).returning({ id: u.id })
  return !!row
}
