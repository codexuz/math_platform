<script setup lang="ts">
/** The streak, today's XP and this week's days, as on the app's missions page. */
defineProps<{ game: GameSummary }>()
const { t } = useI18n()
</script>

<template>
  <section
    class="space-y-4 rounded-3xl bg-flame-soft p-5"
    data-testid="streak-card"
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
          {{ t('g.missions.xp', { n: game.todayXp }) }}
        </p>
      </div>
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
