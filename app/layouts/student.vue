<script setup lang="ts">
/**
 * The student app: a collapsible sidebar (exam, sections, account) on large screens; on phones
 * the sidebar opens from the top bar and a tab bar sits at the bottom.
 */
const { t } = useI18n()
const { groups, tabs } = useStudentNav()
const { data: me } = await useMe()
const { clear } = useUserSession()
const open = ref(false)
// Overlays (popovers, modals) are teleported to <body>, so the 3D look is switched on there.
useHead({ bodyAttrs: { class: 'game' } })
// Bold menu rows; the current section gets a blue outline like a selected card.
const navUi = {
  link: 'py-2 text-[0.95rem] font-bold rounded-xl before:rounded-xl data-active:before:ring-2 data-active:before:ring-primary/40',
  linkLeadingIcon: 'size-6'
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
      :ui="{ footer: 'border-t border-default', header: 'h-16' }"
    >
      <template #header="{ collapsed }">
        <AppLogo :compact="collapsed" />
      </template>

      <template #default="{ collapsed }">
        <UDropdownMenu
          :items="exams"
          :content="{ align: 'start' }"
          :ui="{ content: 'w-60' }"
        >
          <UButton
            :label="collapsed ? undefined : t(`exams.${exam.key}.name`)"
            :avatar="{ src: exam.image, alt: '' }"
            :trailing-icon="collapsed ? undefined : 'i-lucide-chevrons-up-down'"
            color="primary"
            variant="soft"
            block
            :square="collapsed"
            class="justify-start"
            :ui="{ trailingIcon: 'ms-auto' }"
          />
        </UDropdownMenu>

        <UNavigationMenu
          :collapsed="collapsed"
          :items="groups[0]"
          orientation="vertical"
          tooltip
          class="mt-2"
          :ui="navUi"
        />
        <USeparator class="my-1" />
        <UNavigationMenu
          :collapsed="collapsed"
          :items="groups[1]"
          orientation="vertical"
          tooltip
          :ui="navUi"
        />
        <UNavigationMenu
          :collapsed="collapsed"
          :items="groups[2]"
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
            class="justify-start"
            data-testid="account"
          >
            <UAvatar
              :alt="me?.name"
              size="sm"
            />
            <span
              v-if="!collapsed"
              class="truncate"
            >{{ me?.name }}</span>
            <UIcon
              v-if="!collapsed"
              name="i-lucide-chevrons-up-down"
              class="ms-auto size-4 text-dimmed"
            />
          </UButton>
        </UDropdownMenu>
      </template>
    </UDashboardSidebar>

    <slot />

    <UNavigationMenu
      :items="tabs"
      class="fixed inset-x-0 bottom-0 z-40 border-t border-default bg-default/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      :ui="{ list: 'grid grid-cols-5 w-full', item: 'py-0', link: 'flex-col gap-1 py-2 text-[0.7rem] font-bold justify-center before:inset-x-2 before:inset-y-1 before:rounded-xl', linkLeadingIcon: 'size-6' }"
      aria-label="Tabs"
    />
    <AdAnchor />
  </UDashboardGroup>
</template>
