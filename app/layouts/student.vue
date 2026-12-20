<script setup lang="ts">
/**
 * The student app: a solid violet, collapsible sidebar (labelled sections, account)
 * on large screens. Phones get no sidebar: an icon tab bar sits at the bottom, and its More button
 * opens a bottom sheet with the other sections and the account.
 */
const { t } = useI18n()
const { groups } = useStudentNav()
const { me, logout, links } = await useStudentAccount()
// Overlays (popovers, modals) are teleported to <body>, so the app class is set there too.
useHead({ bodyAttrs: { class: 'game' } })
/** Inside the mobile app's web view the app draws the navigation itself. */
const inApp = useCookie('mm_app')

const account = computed(() => [
  [{ label: me.value?.name ?? '', type: 'label' as const }],
  links.value,
  [{ label: t('app.logout'), icon: 'i-lucide-log-out', onSelect: logout }]
])
</script>

<template>
  <UDashboardGroup
    unit="rem"
    class="game"
  >
    <UDashboardSidebar
      v-if="!inApp"
      collapsible
      :default-size="16"
      :ui="BRAND_SIDEBAR_UI"
    >
      <template #header="{ collapsed }">
        <AppLogo
          :compact="collapsed"
          on-brand
        />
      </template>

      <template #default="{ collapsed }">
        <UNavigationMenu
          :collapsed="collapsed"
          :items="groups[0]"
          orientation="vertical"
          tooltip
          :ui="brandNavUi(collapsed)"
        />
        <UNavigationMenu
          :collapsed="collapsed"
          :items="groups[1]"
          orientation="vertical"
          tooltip
          class="mt-auto"
          :ui="brandNavUi(collapsed)"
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
            :class="['text-white hover:bg-white/10', collapsed ? 'size-10 -mx-1 justify-center p-0' : 'justify-start']"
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

    <template v-if="!inApp">
      <StudentTabBar />
      <AdAnchor />
    </template>
  </UDashboardGroup>
</template>
