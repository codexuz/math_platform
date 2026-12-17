/** The student app's menu: sections as in Makon (practise, learn, progress), in one place for the sidebar and the phone's menu. */
export function useStudentNav() {
  const { t } = useI18n()
  return computed(() => [
    { items: [{ label: t('app.home'), icon: 'i-lucide-house', to: '/app' }] },
    {
      title: t('app.practise'),
      items: [
        { label: t('app.drills'), icon: 'i-lucide-zap', to: '/app/practice' },
        { label: t('app.bank'), icon: 'i-lucide-library', to: '/app/bank' },
        { label: t('app.mocks'), icon: 'i-lucide-clipboard-check', to: '/app/mocks' },
        { label: t('app.predicted'), icon: 'i-lucide-compass', to: '/app/predicted' }
      ]
    },
    {
      title: t('app.learn'),
      items: [
        { label: t('app.lessons'), icon: 'i-lucide-circle-play', to: '/app/lessons' },
        { label: t('app.classes'), icon: 'i-lucide-users', to: '/app/classes' },
        { label: t('app.tutor'), icon: 'i-lucide-sparkles', to: '/app/tutor', soon: true }
      ]
    },
    {
      title: t('app.progress'),
      items: [
        { label: t('app.mistakes'), icon: 'i-lucide-bookmark', to: '/app/mistakes' },
        { label: t('app.analytics'), icon: 'i-lucide-chart-column', to: '/app/analytics' }
      ]
    }
  ])
}
