<script setup lang="ts">
/** The streak, today's XP against the goal, and this week's days, as on the app's missions page. */
defineProps<{ game: GameSummary }>()
const { t } = useI18n()
</script>

<template>
  <section
    class="space-y-4 rounded-3xl bg-flame-soft p-5"
    data-testid="goal-card"
  >
    <div class="flex items-center gap-3">
      <UIcon
        name="i-lucide-flame"
        class="size-11 text-flame"
        :class="game.streak ? '[&_*]:fill-current' : ''"
      />
      <div class="flex-1">
        <p class="text-xl font-extrabold leading-tight text-highlighted">
          {{ t('g.play.streak', { n: game.streak }) }}
        </p>
        <p class="tabular text-toned">
          {{ game.todayXp }}/{{ game.dailyGoal }} XP
        </p>
      </div>
      <span
        v-if="game.todayXp >= game.dailyGoal"
        class="grid size-9 place-items-center rounded-full bg-jade-600 text-white"
      ><UIcon
        name="i-lucide-check"
        class="size-5"
      /></span>
    </div>
    <div
      class="h-3 overflow-hidden rounded-full bg-black/8 dark:bg-white/12"
      role="progressbar"
      :aria-valuenow="Math.min(game.todayXp, game.dailyGoal)"
      aria-valuemin="0"
      :aria-valuemax="game.dailyGoal"
      :aria-label="t('game.goal')"
    >
      <div
        class="h-full rounded-full bg-flame transition-[width] duration-500"
        :style="{ width: `${Math.min(1, game.todayXp / game.dailyGoal) * 100}%` }"
      />
    </div>
    <ol class="flex justify-between">
      <li
        v-for="d in game.week"
        :key="d.day"
        class="flex flex-col items-center gap-1"
      >
        <span
          class="grid size-9 place-items-center rounded-full text-white"
          :class="[d.active ? 'bg-flame' : 'bg-default', d.today ? 'ring-2 ring-flame' : '']"
        ><UIcon
          v-if="d.active"
          name="i-lucide-check"
          class="size-4.5"
        /></span>
        <span class="text-xs text-toned tabular">{{ Number(d.day.slice(8)) }}</span>
      </li>
    </ol>
  </section>
</template>
