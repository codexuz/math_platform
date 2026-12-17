<script setup lang="ts">
/** The top bar of every student page: the sidebar toggle, the title, streak and XP. */
defineProps<{ title: string }>()
const { t } = useI18n()
const { data: me } = useMe()
</script>

<template>
  <UDashboardNavbar
    :title="title"
    :ui="{ right: 'gap-2' }"
  >
    <template #leading>
      <UDashboardSidebarCollapse />
    </template>
    <template #right>
      <slot name="right" />
      <UTooltip :text="t('app.streakTip')">
        <UBadge
          :label="String(me?.streak ?? 0)"
          icon="i-lucide-flame"
          :color="me?.activeToday ? 'warning' : 'neutral'"
          variant="soft"
          size="lg"
          class="tabular"
          data-testid="streak"
        />
      </UTooltip>
      <UTooltip :text="t('app.xpTip')">
        <UBadge
          :label="`${me?.xp ?? 0} XP`"
          icon="i-lucide-zap"
          color="secondary"
          variant="soft"
          size="lg"
          class="hidden tabular sm:inline-flex"
          data-testid="xp"
        />
      </UTooltip>
      <LangSwitch />
    </template>
  </UDashboardNavbar>
</template>
