/** Signs out and leaves for the home page. */
export function useLogout() {
  const { clear } = useUserSession()
  return async () => {
    await $fetch('/api/auth/logout', { method: 'POST' })
    await clear()
    clearNuxtData()
    await navigateTo('/')
  }
}
