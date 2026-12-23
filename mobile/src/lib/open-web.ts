/** Pages of the site inside the app, and the way back: which of them the app has as screens of its own. */
import { router, type Href } from 'expo-router'
import { API_URL } from './api'

/** Opens a page of the site (a lecture, the question player, a test), signed in. */
export const openWeb = (to: string) => router.push({ pathname: '/web', params: { to } })

/**
 * The app's own screen for an address of the site. `home`: the path; `close`: nothing in
 * particular, back to where the page was opened from; null: a page only the site has.
 */
export function ownScreen(url: string): Href | 'home' | 'close' | null {
  if (!url.startsWith(API_URL)) return null
  const path = url.slice(API_URL.length).split(/[?#]/)[0]!.replace(/\/$/, '')
  if (path === '/app') return 'home'
  if (['', '/login', '/app/practice', '/app/profile', '/app/parents'].includes(path)) return 'close'
  if (path === '/app/courses') return '/courses'
  const lesson = /^\/app\/lesson\/(\d+)(?:\/(vocabulary|exercises))?$/.exec(path)
  if (lesson) return { pathname: lesson[2] === 'vocabulary' ? '/lesson/[id]/vocabulary' : lesson[2] ? '/lesson/[id]/exercises' : '/lesson/[id]', params: { id: lesson[1]! } }
  const exercise = /^\/app\/exercise\/(\d+)$/.exec(path)
  return exercise ? { pathname: '/exercise/[id]', params: { id: exercise[1]! } } : null
}

/** Goes to a screen that may be open further down: back to it, without piling up a second one. */
export const goTo = (to: Href) => router.dismissTo(to)
export const goHome = () => { if (router.canDismiss()) router.dismissAll(); else router.replace('/') }
export const goBack = (to: Href) => { if (router.canGoBack()) router.back(); else router.replace(to) }
