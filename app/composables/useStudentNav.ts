import type { NavigationMenuItem } from '@nuxt/ui'

/** The student app's sections: sidebar groups and the phone tab bar. */
export function useStudentNav() {
  const { t } = useI18n()
  const groups = computed<NavigationMenuItem[][]>(() => [
    [
      { label: t('app.home'), icon: 'i-lucide-house', to: '/app', exact: true },
      { label: t('app.topics'), icon: 'i-lucide-zap', to: '/app/topics' },
      { label: t('app.mocks'), icon: 'i-lucide-clipboard-check', to: '/app/mocks' },
      { label: t('app.mistakes'), icon: 'i-lucide-rotate-ccw', to: '/app/mistakes' },
      { label: t('app.analytics'), icon: 'i-lucide-chart-column', to: '/app/analytics' }
    ],
    [
      { label: t('app.lessons'), icon: 'i-lucide-play-circle', badge: t('app.soon'), disabled: true },
      { label: t('app.tutor'), icon: 'i-lucide-sparkles', badge: t('app.soon'), disabled: true }
    ]
  ])
  const tabs = computed<NavigationMenuItem[]>(() => [
    { label: t('app.home'), icon: 'i-lucide-house', to: '/app', exact: true },
    { label: t('app.topicsShort'), icon: 'i-lucide-zap', to: '/app/topics' },
    { label: t('app.mocksShort'), icon: 'i-lucide-clipboard-check', to: '/app/mocks' },
    { label: t('app.mistakesShort'), icon: 'i-lucide-rotate-ccw', to: '/app/mistakes' },
    { label: t('app.analyticsShort'), icon: 'i-lucide-chart-column', to: '/app/analytics' }
  ])
  return { groups, tabs }
}
