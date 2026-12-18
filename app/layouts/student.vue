<script setup lang="ts">
/**
 * The student app: a solid violet, collapsible sidebar (exam switcher, labelled sections, account)
 * on large screens; on phones the sidebar opens from the top bar and a tab bar sits at the bottom.
 */
const { t } = useI18n()
const { groups, tabs } = useStudentNav()
const { data: me } = await useMe()
const { clear } = useUserSession()
const open = ref(false)
// Overlays (popovers, modals) are teleported to <body>, so the app class is set there too.
useHead({ bodyAttrs: { class: 'game' } })
// The sidebar is solid violet (as on Makon): white rows, the current one on a lighter pill.
const navUi = {
  link: 'py-2 px-3 text-[0.925rem] font-medium text-white/85 hover:text-white data-active:text-white data-active:before:bg-white/20 hover:not-data-active:before:bg-white/10 focus-visible:before:ring-white/70 data-disabled:text-white/50',
  linkLeadingIcon: 'size-5 text-white/75 group-hover:text-white group-data-active:text-white group-data-disabled:text-white/40',
  linkTrailingBadge: 'font-semibold',
  linkTrailingBadgeSize: 'sm' as const,
  label: 'px-3 pt-4 pb-1 text-white/75',
  separator: 'hidden'
}

// The school the student prepares for: switching it changes topics, tests and the home plan.
const exam = computed(() => examByKey(prepExam(me.value?.exam)) ?? EXAMS[0]!)
const showError = useApiError()
async function setExam(key: PrepExam) {
  if (key === exam.value.key) return
  try {
    await $fetch('/api/me', { method: 'PATCH', body: { exam: key } })
    await refreshNuxtData()
  } catch (e) {
    showError(e)
  }
}
const exams = computed(() => [EXAMS.map(e => ({
  label: t(`exams.${e.key}.name`),
  avatar: { src: e.image, alt: '' },
  type: 'checkbox' as const,
  checked: e.key === exam.value.key,
  onSelect: () => setExam(e.key as PrepExam)
}))])
const shortExams = computed(() => EXAMS.map(e => ({ key: e.key as PrepExam, short: e.short, name: t(`exams.${e.key}.name`) })))

async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await clear()
  await navigateTo('/')
}
const account = computed(() => [
  [{ label: me.value?.name ?? '', type: 'label' as const }],
  [
    { label: t('app.settings'), icon: 'i-lucide-settings', to: '/app/settings' },
    ...(me.value?.role === 'admin' ? [{ label: 'Admin', icon: 'i-lucide-shield', to: '/admin' }] : [])
  ],
  [{ label: t('app.logout'), icon: 'i-lucide-log-out', onSelect: logout }]
])
</script>

<template>
  <UDashboardGroup
    unit="rem"
    class="game"
  >
    <UDashboardSidebar
      v-model:open="open"
      collapsible
      :default-size="16"
      :ui="{ root: 'bg-side border-e-0 dark:bg-side-dark text-white', content: 'bg-side dark:bg-side-dark text-white', header: 'h-16', footer: 'border-t border-white/15' }"
    >
      <template #header="{ collapsed }">
        <AppLogo
          :compact="collapsed"
          on-brand
        />
      </template>

      <template #default="{ collapsed }">
        <!-- The exam switcher: a segmented control, as Makon's SAT / ACT / AP. -->
        <div
          v-if="!collapsed"
          class="grid grid-cols-3 gap-1 rounded-xl bg-white/12 p-1"
          role="radiogroup"
          :aria-label="t('nav2.exam')"
          data-testid="exam-switch"
        >
          <UTooltip
            v-for="e in shortExams"
            :key="e.key"
            :text="e.name"
          >
            <button
              type="button"
              role="radio"
              :aria-checked="e.key === exam.key"
              :aria-label="e.name"
              class="rounded-lg py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-white"
              :class="e.key === exam.key ? 'bg-white/25 text-white' : 'text-white/85 hover:bg-white/10 hover:text-white'"
              @click="setExam(e.key)"
            >
              {{ e.short }}
            </button>
          </UTooltip>
        </div>
        <UDropdownMenu
          v-else
          :items="exams"
          :content="{ align: 'start', side: 'right' }"
          :ui="{ content: 'w-60' }"
        >
          <UButton
            :label="exam.short"
            :aria-label="t(`exams.${exam.key}.name`)"
            color="neutral"
            variant="ghost"
            square
            class="w-full justify-center rounded-lg bg-white/12 text-xs text-white hover:bg-white/20"
          />
        </UDropdownMenu>

        <UNavigationMenu
          :collapsed="collapsed"
          :items="groups[0]"
          orientation="vertical"
          tooltip
          :ui="navUi"
        />
        <UNavigationMenu
          :collapsed="collapsed"
          :items="groups[1]"
          orientation="vertical"
          tooltip
          class="mt-auto"
          :ui="navUi"
        />
      </template>

      <template #footer="{ collapsed }">
        <UDropdownMenu
          :items="account"
          :content="{ align: 'start', side: 'top' }"
          :ui="{ content: 'w-56' }"
        >
          <UButton
            color="neutral"
            variant="ghost"
            block
            :square="collapsed"
            class="justify-start text-white hover:bg-white/10"
            data-testid="account"
          >
            <UAvatar
              :alt="me?.name"
              size="sm"
              :ui="{ root: 'bg-white/20', fallback: 'text-white' }"
            />
            <span
              v-if="!collapsed"
              class="truncate"
            >{{ me?.name }}</span>
            <UIcon
              v-if="!collapsed"
              name="i-lucide-chevrons-up-down"
              class="ms-auto size-4 text-white/60"
            />
          </UButton>
        </UDropdownMenu>
      </template>
    </UDashboardSidebar>

    <slot />

    <UNavigationMenu
      :items="tabs"
      class="fixed inset-x-0 bottom-0 z-40 border-t border-default bg-default/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      :ui="{ list: 'grid grid-cols-5 w-full', item: 'py-0', link: 'flex-col gap-1 py-2 text-[0.7rem] font-semibold justify-center text-muted before:inset-x-1.5 before:inset-y-1 before:rounded-xl data-active:text-primary data-active:before:bg-primary/10', linkLeadingIcon: 'size-6 text-dimmed group-data-active:text-primary' }"
      aria-label="Tabs"
    />
    <AdAnchor />
  </UDashboardGroup>
</template>
