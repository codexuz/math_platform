/**
 * The signed-in student's exam and account actions, shared by the sidebar (large screens) and the
 * tab bar's More sheet (phones): the settings and admin links, and logging out. The exam is
 * changed in Settings.
 */
export async function useStudentAccount() {
  // Every composable before the first await, while the Nuxt instance is still in reach.
  const { t } = useI18n()
  const { clear } = useUserSession()
  const { data: me } = await useMe()

  const exam = computed(() => examByKey(prepExam(me.value?.exam)) ?? EXAMS[0]!)
  async function logout() {
    await $fetch('/api/auth/logout', { method: 'POST' })
    await clear()
    await navigateTo('/')
  }
  const links = computed(() => [
    { label: t('app.settings'), icon: 'i-lucide-settings', to: '/app/settings' },
    ...(me.value?.role === 'admin' ? [{ label: 'Admin', icon: 'i-lucide-shield', to: '/admin' }] : [])
  ])
  return { me, exam, logout, links }
}
