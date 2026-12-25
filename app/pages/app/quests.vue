<script setup lang="ts">
/** Missions, as in the app: the day's goal and its tasks with their coins. The goal can be changed here. */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t } = useI18n()
useSeoMeta({ title: () => t('g.missions.title'), robots: 'noindex' })
const { data: game } = await useGame()

const showError = useApiError()
const goals = computed(() => DAILY_GOALS.map((g, i) => ({ value: g, label: t(`g.start.goals[${i}]`) })))
const saving = ref(false)
async function setGoal(v: number) {
  saving.value = true
  try {
    await $fetch('/api/me', { method: 'PATCH', body: { dailyGoal: v } })
    await refreshGame()
  } catch (e) {
    showError(e)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <UDashboardPanel id="quests">
    <template #header>
      <StudentNavbar :title="t('g.missions.title')" />
    </template>
    <template #body>
      <div
        v-if="game"
        class="mx-auto w-full max-w-xl space-y-7"
      >
        <h1 class="text-2xl font-extrabold text-highlighted lg:hidden">
          {{ t('g.missions.title') }}
        </h1>
        <GoalCard :game="game" />

        <section class="space-y-3">
          <h2 class="text-lg font-bold text-highlighted">
            {{ t('g.missions.today') }}
          </h2>
          <div class="rounded-2xl border-2 border-accented p-4">
            <QuestList :quests="game.quests" />
          </div>
        </section>

        <section class="space-y-3">
          <h2 class="text-lg font-bold text-highlighted">
            {{ t('game.goal') }}
          </h2>
          <div
            class="grid grid-cols-2 gap-3"
            role="radiogroup"
            :aria-label="t('game.goal')"
            data-testid="goal-pick"
          >
            <button
              v-for="g in goals"
              :key="g.value"
              type="button"
              role="radio"
              :aria-checked="game.dailyGoal === g.value"
              :disabled="saving"
              class="tile flex min-h-14 items-center justify-between gap-2 px-4 py-2 focus-visible:outline-2 focus-visible:outline-primary"
              :class="game.dailyGoal === g.value ? 'tile-on' : ''"
              :data-testid="`goal-${g.value}`"
              @click="setGoal(g.value)"
            >
              <span class="font-bold text-highlighted">{{ g.label }}</span>
              <span class="text-sm text-muted tabular">{{ g.value }} XP</span>
            </button>
          </div>
        </section>
      </div>
    </template>
  </UDashboardPanel>
</template>
