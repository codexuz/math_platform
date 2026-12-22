/** What the native and web frames share. */
import { API_URL } from '@/lib/api'

export interface WebFrameProps {
  uri: string
  onLoaded: () => void
  onFailed: () => void
  /** Called when the page goes back to a place the app shows natively; the screen closes. */
  onLeave: () => void
}

/** Pages the app shows natively: going there closes the web view. */
export function leavesApp(url: string) {
  if (!url.startsWith(API_URL)) return false
  const path = url.slice(API_URL.length).split(/[?#]/)[0]!.replace(/\/$/, '')
  return path === '' || path === '/app' || path === '/app/lessons' || path === '/app/mocks' || path === '/login' || path === '/app/exam' || path === '/app/practice' || path === '/app/profile' || path === '/app/parents'
}
