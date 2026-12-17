/**
 * Counts page views for the admin statistics: one beacon per page the visitor opens (admin pages
 * are not counted). The server keeps no IP address, only a random visitor id in a cookie.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter()
  let last = ''
  const send = (path: string) => {
    if (path === last || path.startsWith('/admin')) return
    last = path
    const body = JSON.stringify({ path })
    try {
      if (navigator.sendBeacon?.('/api/track', new Blob([body], { type: 'application/json' }))) return
    } catch {
      // fall through to fetch
    }
    fetch('/api/track', { method: 'POST', body, headers: { 'content-type': 'application/json' }, keepalive: true }).catch(() => {})
  }
  nuxtApp.hook('app:mounted', () => send(router.currentRoute.value.path))
  router.afterEach((to, _from, failure) => {
    if (!failure) send(to.path)
  })
})
