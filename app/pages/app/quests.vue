<script setup lang="ts">
/** Missions, as in the app: the streak, the day's tasks with their coins, and the games of the course. */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
useSeoMeta({ title: () => t('g.missions.title'), robots: 'noindex' })
const { data: game } = await useGame()
const { data: games } = await useFetch<ArcadeView>('/api/games', { key: 'games', query: { lang: locale } })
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
        <StreakCard :game="game" />

        <section class="space-y-3">
          <h2 class="text-lg font-bold text-highlighted">
            {{ t('g.missions.today') }}
          </h2>
          <div class="rounded-2xl border-2 border-accented p-4">
            <QuestList :quests="game.quests" />
          </div>
        </section>

        <section
          v-if="games?.games.length"
          class="space-y-3"
          data-testid="games"
        >
          <h2 class="text-lg font-bold text-highlighted">
            {{ t('g.games.title') }}
          </h2>
          <ArcadeCards :view="games" />
        </section>
      </div>
    </template>
  </UDashboardPanel>
</template>
