/** Pages for signing in. Who is signed in already goes on, by way of onboarding if it is not done. */
export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn, user } = useUserSession()
  if (loggedIn.value) return navigateTo(user.value?.onboarded === false ? '/onboarding' : nextPage(to.query.next), { replace: true })
})
