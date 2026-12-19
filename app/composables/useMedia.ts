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

/**
 * Sends a lesson video or file (up to 4 GB) straight through to storage, without a form: the body
 * is the file itself, so the server never holds it in memory. `onProgress` gets 0–100.
 */
export async function streamMedia(file: File, kind: 'video' | 'file', onProgress?: (pct: number) => void): Promise<MediaItem> {
  const duration = kind === 'video' ? await videoDuration(file) : null
  const query = new URLSearchParams({ kind, name: file.name })
  if (duration) query.set('duration', String(duration))
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('PUT', `/api/admin/media/stream?${query}`)
    xhr.responseType = 'json'
    xhr.setRequestHeader('content-type', file.type || 'application/octet-stream')
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100))
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve(xhr.response as MediaItem)
      else reject({ data: xhr.response ?? { statusMessage: `Upload failed (${xhr.status})` } })
    }
    xhr.onerror = () => reject({ data: { statusMessage: 'Upload failed: network error' } })
    xhr.send(file)
  })
}
