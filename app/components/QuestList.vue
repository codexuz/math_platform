<script setup lang="ts">
/** Today’s tasks with progress and the coins to take once a task is done. */
defineProps<{ quests: GameQuest[] }>()
const { t } = useI18n()
const { claim, busy } = useClaimQuest()
const title = useQuestTitle()
</script>

<template>
  <p
    v-if="!quests.length"
    class="text-sm text-muted"
    data-testid="quests-none"
  >
    {{ t('quests.none') }}
  </p>
  <div
    v-else
    class="space-y-4"
  >
    <div
      v-for="q in quests"
      :key="q.id"
      class="flex items-center gap-3"
      :data-testid="`quest-${q.id}`"
    >
      <UAvatar
        :icon="q.icon"
        size="lg"
        :ui="{ root: q.done ? 'bg-secondary-400 rounded-xl' : 'bg-elevated rounded-xl', icon: q.done ? 'text-secondary-950' : 'text-secondary-500' }"
      />
      <div class="min-w-0 flex-1 space-y-1.5">
        <p class="text-sm font-bold text-highlighted">
          {{ title(q) }}
        </p>
        <UProgress
          :model-value="q.value"
          :max="q.target"
          color="secondary"
          size="lg"
        />
        <p class="text-xs font-bold text-muted tabular">
          {{ q.value }} / {{ q.target }}
        </p>
      </div>
      <UButton
        v-if="q.done && !q.claimed"
        :label="`+${q.coins}`"
        color="primary"
        size="sm"
        :loading="busy === q.id"
        class="animate-pop"
        :data-testid="`claim-${q.id}`"
        @click="claim(q.id, $event.currentTarget)"
      >
        <template #leading>
          <img
            src="/img/game/coin.webp"
            alt=""
            class="size-5"
          >
        </template>
      </UButton>
      <UBadge
        v-else-if="q.claimed"
        icon="i-lucide-check"
        color="success"
        variant="soft"
        size="lg"
        :aria-label="t('quests.claimed')"
      />
      <UBadge
        v-else
        :label="String(q.coins)"
        color="neutral"
        variant="outline"
        size="lg"
        class="tabular"
      >
        <template #leading>
          <img
            src="/img/game/coin.webp"
            alt=""
            class="size-4"
          >
        </template>
      </UBadge>
    </div>
  </div>
</template>
