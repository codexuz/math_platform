/** Uploads for the admin: the library's item shape and an upload that reports its progress. */
export interface MediaItem {
  id: number
  kind: 'image' | 'audio'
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
  audio: 'audio/mpeg,audio/mp4,audio/x-m4a,audio/ogg,audio/wav,audio/x-wav,audio/webm,audio/flac,.mp3,.m4a,.ogg,.wav,.webm,.flac'
}

export const formatBytes = (n: number) => (n < 1024 ? `${n} B` : n < 1024 ** 2 ? `${(n / 1024).toFixed(0)} KB` : `${(n / 1024 ** 2).toFixed(1)} MB`)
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
