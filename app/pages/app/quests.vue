<script setup lang="ts">
/** Missions, as in the app: the day's goal, its tasks with their coins, and the week's leaders. The goal can be changed here. */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t } = useI18n()
useSeoMeta({ title: () => t('g.missions.title'), robots: 'noindex' })
const { data: game } = await useGame()
interface Row { userId: number, name: string, avatar: string | null, xp: number, rank: number, me: boolean }
const { data: board } = await useFetch<{ me: Row | null, rows: Row[] }>('/api/ranking', { key: 'missions-board', query: { period: 'week' } })
const rows = computed(() => {
  const top = board.value?.rows.slice(0, 10) ?? []
  const me = board.value?.me
  return [...top, ...(me && !top.some(r => r.me) ? [me] : [])].map(r => ({ rank: r.rank, avatar: r.avatar ?? '🙂', name: r.me ? `${r.name} (${t('g.missions.you')})` : r.name, value: r.xp, me: r.me }))
})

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
          <div class="flex items-baseline justify-between gap-3">
            <h2 class="text-lg font-bold text-highlighted">
              {{ t('g.missions.week') }}
            </h2>
            <NuxtLink
              to="/app/ranking"
              class="text-sm font-bold text-primary hover:underline"
            >{{ t('app.seeAll') }}</NuxtLink>
          </div>
          <div
            v-if="rows.length"
            class="overflow-hidden rounded-2xl border-2 border-accented"
          >
            <RankList :rows="rows" />
          </div>
          <p
            v-else
            class="text-muted"
          >
            {{ t('g.missions.nobody') }}
          </p>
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
