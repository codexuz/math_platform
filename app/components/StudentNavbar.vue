<script setup lang="ts">
/**
 * The top bar of every student page. Large screens: the sidebar collapse button, the title and the
 * learner's stats. Phones: the logo and the stats; the title stays for screen readers only, since
 * the tab bar already shows where you are. The `lead` slot takes the place of the logo and title
 * (the path's course picker).
 */
defineProps<{ title: string }>()
</script>

<template>
  <UDashboardNavbar
    :title="$slots.lead ? undefined : title"
    :toggle="false"
    :ui="{ left: 'min-w-0', right: 'gap-1 sm:gap-2', title: 'font-extrabold max-lg:sr-only' }"
  >
    <template #leading>
      <UDashboardSidebarCollapse class="max-lg:hidden" />
      <slot name="lead">
        <AppLogo
          compact
          to="/app"
          class="lg:hidden"
        />
      </slot>
    </template>
    <template #right>
      <slot name="right" />
      <GameStats />
      <LangSwitch class="max-lg:hidden" />
    </template>
  </UDashboardNavbar>
</template>
