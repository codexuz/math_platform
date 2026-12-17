<script setup lang="ts">
import { useNow } from '@vueuse/core'
/** Daily tasks and the daily XP goal (which the student can change). */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t } = useI18n()
useSeoMeta({ title: () => t('nav2.quests'), robots: 'noindex' })
const { data: game } = useGame()
const showError = useApiError()

const goals = computed(() => DAILY_GOALS.map(g => ({
  value: g,
  label: t(`quests.goal${g}`),
  description: t('quests.goalXp', { n: g })
})))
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
const now = useNow({ interval: 60_000 })
const hoursLeft = computed(() => {
  const tashkent = new Date(now.value.getTime() + 5 * 3600_000)
  return 23 - tashkent.getUTCHours()
})
</script>

<template>
  <UDashboardPanel id="quests">
    <template #header>
      <StudentNavbar :title="t('nav2.quests')" />
    </template>
    <template #body>
      <div
        v-if="game"
        class="mx-auto w-full max-w-3xl"
      >
        <div class="space-y-6">
          <UCard
            :ui="{ root: 'bg-secondary-400 ring-0 game:ring-0 text-secondary-950', body: 'flex items-center gap-4 p-5 sm:p-6' }"
          >
            <div class="flex-1 space-y-1">
              <h2 class="text-2xl">
                {{ t('quests.title') }}
              </h2>
              <p class="font-semibold opacity-80">
                {{ t('quests.sub') }}
              </p>
            </div>
            <img
              src="/img/game/coin.webp"
              alt=""
              class="size-24 shrink-0"
            >
          </UCard>

          <UCard :ui="{ body: 'space-y-5' }">
            <div class="flex items-center justify-between gap-3">
              <h3 class="text-xl text-highlighted">
                {{ t('quests.daily') }}
              </h3>
              <UBadge
                :label="t('quests.hoursLeft', { n: hoursLeft })"
                icon="i-lucide-clock"
                color="warning"
                variant="soft"
              />
            </div>
            <QuestList :quests="game.quests" />
          </UCard>

          <UCard :ui="{ body: 'space-y-4' }">
            <div class="space-y-1">
              <h3 class="text-xl text-highlighted">
                {{ t('game.goal') }}
              </h3>
              <p class="text-sm text-muted">
                {{ t('quests.goalSub', { now: game.todayXp, goal: game.dailyGoal }) }}
              </p>
            </div>
            <UProgress
              :model-value="Math.min(game.todayXp, game.dailyGoal)"
              :max="game.dailyGoal"
              color="secondary"
              size="xl"
            />
            <URadioGroup
              :model-value="game.dailyGoal as typeof DAILY_GOALS[number]"
              :items="goals"
              variant="card"
              :disabled="saving"
              :ui="{ fieldset: 'grid grid-cols-2 gap-3 sm:grid-cols-4' }"
              data-testid="goal-pick"
              @update:model-value="v => setGoal(Number(v))"
            />
          </UCard>
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
