/** A page of the site inside the app (web preview: an iframe). */
import { createElement, useEffect } from 'react'
import { API_URL } from '@/lib/api'
import type { WebFrameProps } from './web-frame.shared'

export function WebFrame({ uri, onLoaded, onVisit }: WebFrameProps) {
  useEffect(() => {
    // A same-origin frame can be watched; a cross-origin one cannot, and the close button remains.
    const id = setInterval(() => {
      const frame = document.getElementById('mm-web') as HTMLIFrameElement | null
      try {
        const href = frame?.contentWindow?.location.href
        if (href?.startsWith(API_URL) && onVisit(href)) clearInterval(id)
      } catch { /* cross-origin */ }
    }, 500)
    return () => clearInterval(id)
  }, [onVisit])
  return createElement('iframe', { id: 'mm-web', src: uri, onLoad: onLoaded, style: { flex: 1, border: 0, width: '100%', height: '100%' }, allow: 'autoplay; fullscreen' })
}
