import type { NavigationMenuItem } from '@nuxt/ui'

/**
 * The student app's sections: sidebar groups (with section labels), the phone tab bar (four icons)
 * and the rest of the sections, which the tab bar's More sheet lists.
 */
export function useStudentNav() {
  const { t } = useI18n()
  // Grouped as on Makon: home, then labelled practise / progress / rewards sections.
  const groups = computed<NavigationMenuItem[][]>(() => [
    [
      { label: t('nav2.home'), icon: 'i-lucide-house', to: '/app', exact: true },
      { label: t('nav2.practise'), type: 'label' },
      { label: t('nav2.topics'), icon: 'i-lucide-book-open', to: '/app/topics' },
      { label: t('nav2.tests'), icon: 'i-lucide-clipboard-check', to: '/app/mocks' },
      { label: t('nav2.contests'), icon: 'i-lucide-swords', to: '/app/contests' },
      { label: t('app.mistakes'), icon: 'i-lucide-bookmark', to: '/app/mistakes' },
      { label: t('nav2.progress'), type: 'label' },
      { label: t('app.analytics'), icon: 'i-lucide-chart-column', to: '/app/analytics' },
      { label: t('nav2.ranking'), icon: 'i-lucide-trophy', to: '/app/ranking' },
      { label: t('nav2.profile'), icon: 'i-lucide-circle-user-round', to: '/app/profile' },
      { label: t('nav2.rewards'), type: 'label' },
      { label: t('nav2.quests'), icon: 'i-lucide-list-checks', to: '/app/quests' },
      { label: t('nav2.shop'), icon: 'i-lucide-store', to: '/app/shop' }
    ],
    [
      { label: t('app.lessons'), icon: 'i-lucide-play-circle', badge: t('app.soon'), disabled: true },
      { label: t('app.tutor'), icon: 'i-lucide-sparkles', badge: t('app.soon'), disabled: true }
    ]
  ])
  const tabs = computed<NavigationMenuItem[]>(() => [
    { label: t('nav2.home'), icon: 'i-lucide-house', to: '/app', exact: true },
    { label: t('nav2.topics'), icon: 'i-lucide-book-open', to: '/app/topics' },
    { label: t('nav2.tests'), icon: 'i-lucide-clipboard-check', to: '/app/mocks' },
    { label: t('nav2.contests'), icon: 'i-lucide-swords', to: '/app/contests' }
  ])
  // Every other section, in sidebar order, for the More sheet.
  const more = computed<NavigationMenuItem[]>(() => {
    const inTabs = new Set(tabs.value.map(i => i.to))
    return groups.value.flat().filter(i => i.type !== 'label' && !inTabs.has(i.to))
  })
  return { groups, tabs, more }
}
