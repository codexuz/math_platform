<script setup lang="ts">
/** The week's best scores in a quick game. */
defineProps<{ board: { rows: { rank: number, name: string, score: number, me: boolean }[], me: { rank: number, score: number } | null } | null | undefined }>()
const { t } = useI18n()
</script>

<template>
  <UCard :ui="{ body: 'p-2 sm:p-2' }">
    <template #header>
      <div class="flex items-center justify-between">
        <h2 class="font-extrabold text-highlighted">
          {{ t('games.board') }}
        </h2>
        <UBadge
          v-if="board?.me"
          :label="`#${board.me.rank}`"
          color="primary"
          variant="soft"
        />
      </div>
    </template>
    <RankList
      v-if="board?.rows.length"
      :rows="board.rows.map(r => ({ rank: r.rank, name: r.name, value: r.score, me: r.me }))"
      dense
    />
    <UEmpty
      v-else
      icon="i-lucide-trophy"
      :description="t('contests.beFirst')"
      variant="naked"
      size="sm"
    />
  </UCard>
</template>
