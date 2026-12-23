/** Uploads for the admin: the library's item shape and an upload that reports its progress. */
export interface MediaItem {
  id: number
  kind: 'image' | 'audio' | 'video' | 'file'
  name: string
  mime: string
  size: number
  status: 'processing' | 'ready' | 'failed'
  width: number | null
  height: number | null
  durationSec: number | null
  url: string
  thumbUrl: string | null
  createdAt: string
}

export const MEDIA_ACCEPT = {
  image: 'image/png,image/jpeg,image/gif,image/webp,image/svg+xml',
  audio: 'audio/mpeg,audio/mp4,audio/x-m4a,audio/ogg,audio/wav,audio/x-wav,audio/webm,audio/flac,.mp3,.m4a,.ogg,.wav,.webm,.flac',
  video: 'video/mp4,video/quicktime,video/webm,.mp4,.m4v,.mov,.webm',
  file: 'application/pdf,.pdf,.docx,.xlsx,.pptx'
}

export const formatBytes = (n: number) => (n < 1024 ? `${n} B` : n < 1024 ** 2 ? `${(n / 1024).toFixed(0)} KB` : n < 1024 ** 3 ? `${(n / 1024 ** 2).toFixed(1)} MB` : `${(n / 1024 ** 3).toFixed(2)} GB`)
export const formatDuration = (s: number | null) => (s == null ? '' : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`)

/** Sends one file to /api/admin/media; `onProgress` gets 0–100 while it uploads. */
export function uploadMedia(file: File, onProgress?: (pct: number) => void): Promise<MediaItem> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', '/api/admin/media')
    xhr.responseType = 'json'
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100))
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve(xhr.response as MediaItem)
      else reject({ data: xhr.response ?? { statusMessage: `Upload failed (${xhr.status})` } })
    }
    xhr.onerror = () => reject({ data: { statusMessage: 'Upload failed: network error' } })
    const body = new FormData()
    body.append('file', file)
    xhr.send(body)
  })
}

/** A video's length in seconds, read by the browser from the file itself (null if it cannot). */
export function videoDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const v = document.createElement('video')
    const url = URL.createObjectURL(file)
    const done = (n: number | null) => {
      URL.revokeObjectURL(url)
      resolve(n)
    }
    v.preload = 'metadata'
    v.onloadedmetadata = () => done(Number.isFinite(v.duration) ? Math.round(v.duration) : null)
    v.onerror = () => done(null)
    setTimeout(() => done(null), 15_000)
    v.src = url
  })
}

/** Sends one part once: null when it arrived, else what went wrong and whether trying again can help. */
async function sendPart(url: string, part: Blob, onSent: (bytes: number) => void): Promise<{ again: boolean, error: unknown } | null> {
  const res = await new Promise<{ status: number, body: { statusMessage?: string } | null }>((resolve) => {
    const xhr = new XMLHttpRequest()
    xhr.open('PUT', url)
    xhr.responseType = 'json'
    xhr.setRequestHeader('content-type', 'application/octet-stream')
    xhr.upload.onprogress = e => onSent(e.loaded)
    xhr.onloadend = () => resolve({ status: xhr.status, body: xhr.response })
    xhr.send(part)
  })
  const ok = res.status >= 200 && res.status < 300
  onSent(ok ? part.size : 0)
  if (ok) return null
  return {
    // The app refused it for a reason that stays; a cut-off (499 from Traefik), a busy server or no line may pass.
    again: res.status < 400 || res.status >= 499 || [400, 408, 425, 429].includes(res.status),
    error: { data: res.body?.statusMessage ? res.body : { statusMessage: res.status ? `Upload failed (${res.status})` : 'Upload failed: network error' } }
  }
}
const PART_TRIES = 8

/**
 * Sends a lesson video (up to 4 GB) or file to storage in small parts, so neither the server nor a
 * proxy on the way has to keep one request open for the whole of it. `onProgress` gets 0–100.
 */
export async function uploadInParts(file: File, kind: 'video' | 'file', onProgress?: (pct: number) => void): Promise<MediaItem> {
  const head = new Uint8Array(await file.slice(0, 64).arrayBuffer())
  const { id, partBytes, parts } = await $fetch<{ id: string, partBytes: number, parts: number }>('/api/admin/media/upload', {
    method: 'POST',
    body: { kind, name: file.name, size: file.size, head: btoa(String.fromCharCode(...head)), duration: kind === 'video' ? await videoDuration(file) : null }
  })
  const base = `/api/admin/media/upload/${id}`
  const sent = new Array<number>(parts).fill(0)
  const tries = new Array<number>(parts).fill(0)
  const todo = Array.from({ length: parts }, (_, i) => i)
  let failed = false
  // Two at once is faster; after any trouble one at a time, so a slow line gets a part through before
  // a proxy ends the request.
  let lines = 2
  async function line(no: number) {
    while (todo.length && no < lines && !failed) {
      const i = todo.shift()!
      const trouble = await sendPart(`${base}/${i + 1}`, file.slice(i * partBytes, (i + 1) * partBytes), (bytes) => {
        sent[i] = bytes
        // 100 only once the file is in the library.
        onProgress?.(Math.min(99, Math.floor((sent.reduce((a, b) => a + b, 0) / file.size) * 100)))
      })
      if (!trouble) continue
      if (!trouble.again || ++tries[i]! >= PART_TRIES) {
        failed = true
        throw trouble.error
      }
      lines = 1
      todo.unshift(i)
      if (no === 0) await new Promise(r => setTimeout(r, Math.min(20_000, 1000 * 2 ** (tries[i]! - 1))))
    }
  }
  try {
    await Promise.all([line(0), line(1)])
    // What the second line put back after the first had run out of parts.
    await line(0)
    const item = await $fetch<MediaItem>(`${base}/done`, { method: 'POST', retry: 3, retryDelay: 2000 })
    onProgress?.(100)
    return item
  } catch (e) {
    void $fetch(base, { method: 'DELETE' }).catch(() => {})
    throw e
  }
}
