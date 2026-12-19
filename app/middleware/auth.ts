/** Signed-in pages. A student who signed in for the first time finishes onboarding first. */
export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn, user } = useUserSession()
  if (!loggedIn.value) return navigateTo({ path: '/login', query: { next: to.fullPath } })
  if (user.value?.onboarded === false && to.path !== '/onboarding') {
    return navigateTo({ path: '/onboarding', query: to.fullPath === '/app' ? undefined : { next: to.fullPath } })
  }
})
