export default defineNuxtRouteMiddleware(async (to) => {
  const { loggedIn } = useUserSession()
  if (!loggedIn.value) return navigateTo({ path: '/login', query: { next: to.fullPath } })
  const me = await useRequestFetch()<{ role: string }>('/api/me').catch(() => null)
  if (me?.role !== 'admin') return navigateTo('/app')
})
