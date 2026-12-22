<script setup lang="ts">
/**
 * The student site, with the app's four sections: a violet, collapsible sidebar on large screens,
 * the app's tab bar at the bottom of phones. Account settings are on the parents' page, reached
 * from the profile, so the sidebar's foot only says who is playing.
 */
const { groups } = useStudentNav()
const { data: me } = await useMe()
// Overlays (popovers, modals) are teleported to <body>, so the app class is set there too.
useHead({ bodyAttrs: { class: 'game' } })
/** Inside the mobile app's web view the app draws the navigation itself. */
const inApp = useCookie('mm_app')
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
          to="/app"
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
          data-testid="side-nav"
        />
      </template>

      <template #footer="{ collapsed }">
        <UButton
          to="/app/profile"
          color="neutral"
          variant="ghost"
          block
          :square="collapsed"
          :class="['text-white hover:bg-white/10', collapsed ? 'size-10 -mx-1 justify-center p-0' : 'justify-start']"
          :aria-label="me?.name"
          data-testid="account"
        >
          <span class="grid size-8 shrink-0 place-items-center rounded-full bg-white/20 text-lg leading-none">{{ me?.avatar ?? '🙂' }}</span>
          <span
            v-if="!collapsed"
            class="truncate"
          >{{ me?.name }}</span>
        </UButton>
      </template>
    </UDashboardSidebar>

    <slot />

    <template v-if="!inApp">
      <StudentTabBar />
      <AdAnchor />
    </template>
  </UDashboardGroup>
</template>
