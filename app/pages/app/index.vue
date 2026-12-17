<script setup lang="ts">
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
useSeoMeta({ title: () => t('app.home'), robots: 'noindex' })

interface Home {
  month: { solved: number, correct: number, seconds: number, active: number, accuracy: number | null }
  week: { day: string, solved: number, xp: number }[]
  score: { latest: number | null, band: string | null, best: number | null, count: number, history: number[] }
  plan: { key: 'daily' | 'topic' | 'mistakes' | 'mock', done: boolean, topicId?: number, topic?: string, count?: number }[]
  mistakes: number
  weak: { id: number, name: string, level: number, seen: number }[]
}
const { data: me } = useMe()
const { data } = await useFetch<Home>('/api/stats/home', { query: { lang: locale }, key: 'home' })
const { start, busy } = useStart()
const { data: game } = useGame()
interface HubLite { daily: { size: number, seconds: number, coins: number, players: number, mine: { id: number, finished: boolean, score: number, rank: number | null } | null }, games: { key: GameKey, best: number | null }[] }
const { data: hub } = await useFetch<HubLite>('/api/contests', { key: 'contests' })
const { data: top } = await useFetch<{ rows: { name: string, xp: number, rank: number, me: boolean }[], me: { name: string, xp: number, rank: number } | null }>('/api/ranking', { query: { period: 'week' }, key: 'home-ranking' })
const topRows = computed(() => {
  const rows = (top.value?.rows ?? []).slice(0, 5).map(r => ({ rank: r.rank, name: r.name, value: r.xp, me: r.me }))
  const me = top.value?.me
  if (me && me.rank > 5) rows.push({ rank: me.rank, name: me.name, value: me.xp, me: true })
  return rows
})
const showError = useApiError()
const opening = ref(false)
async function playDaily() {
  const mine = hub.value?.daily.mine
  if (mine?.finished) return navigateTo(`/app/contests/play/${mine.id}`)
  opening.value = true
  try {
    const r = await $fetch<{ id: number }>('/api/contests/daily', { method: 'POST' })
    await navigateTo(`/app/contests/play/${r.id}`)
  } catch (e) {
    showError(e)
  } finally {
    opening.value = false
  }
}

const daysLeft = computed(() => daysUntil(me.value?.goal.examDate))
const target = computed(() => me.value?.goal.target ?? null)
const MAX = 100
const exam = computed(() => examByKey(prepExam(me.value?.exam)) ?? EXAMS[0]!)

const planMeta = computed(() => ({
  daily: { icon: 'i-lucide-sparkles', tone: 'tone-blue', title: t('home.daily'), desc: t('home.dailyD') },
  topic: { icon: 'i-lucide-zap', tone: 'tone-grass', title: t('home.topic'), desc: '' },
  mistakes: { icon: 'i-lucide-rotate-ccw', tone: 'tone-rose', title: t('home.mistakes'), desc: '' },
  mock: { icon: 'i-lucide-clipboard-check', tone: 'tone-red', title: t('home.mock'), desc: t('home.mockD') }
}))
function planDesc(p: Home['plan'][number]) {
  if (p.key === 'topic') return p.topic ?? ''
  if (p.key === 'mistakes') return t('home.mistakesD', { n: p.count ?? 0 })
  return planMeta.value[p.key].desc
}
function runPlan(p: Home['plan'][number]) {
  if (p.key === 'mock') return navigateTo('/app/mocks')
  if (p.key === 'topic' && p.topicId) return start({ mode: 'topic', topicId: p.topicId }, `topic${p.topicId}`)
  return start({ mode: p.key as 'daily' | 'mistakes' })
}
const planDone = computed(() => data.value?.plan.filter(p => p.done).length ?? 0)

const gameTones = ['tone-orange', 'tone-teal', 'tone-pink', 'tone-sky', 'tone-grass', 'tone-grape']
const week = computed(() => (data.value?.week ?? []).map(d => ({ day: weekday(d.day, locale.value), solved: d.solved })))
const minutes = computed(() => Math.round((data.value?.month.seconds ?? 0) / 60))
const stats = computed(() => [
  { label: t('app.solved'), value: data.value?.month.solved ?? 0, icon: 'i-lucide-circle-check', tone: 'tone-grass' },
  { label: t('app.accuracy'), value: data.value?.month.accuracy == null ? '—' : `${data.value.month.accuracy}%`, icon: 'i-lucide-target', tone: 'tone-red' },
  { label: t('app.time'), value: t('home.min', { n: minutes.value }), icon: 'i-lucide-clock', tone: 'tone-sky' },
  { label: t('app.active'), value: t('home.daysN', { n: data.value?.month.active ?? 0 }), icon: 'i-lucide-calendar-check', tone: 'tone-grape' }
])
</script>

<template>
  <UDashboardPanel id="home">
    <template #header>
      <StudentNavbar :title="t('app.home')" />
    </template>

    <template #body>
      <div class="mx-auto grid w-full max-w-6xl gap-4 lg:grid-cols-3 lg:gap-6">
        <StoriesBar class="lg:col-span-3" />

        <section
          class="relative overflow-hidden rounded-3xl bg-linear-to-br from-primary-400 via-primary-500 to-primary-700 p-6 text-white lg:col-span-2 sm:p-7"
          data-testid="home-hero"
        >
          <div class="pointer-events-none absolute -top-20 -left-10 size-64 rounded-full bg-white/15 blur-3xl" />
          <div class="relative flex items-center gap-4">
            <div class="min-w-0 flex-1 space-y-3">
              <span class="inline-flex items-center gap-2 rounded-full bg-white/20 py-1 ps-1 pe-3 text-sm font-semibold">
                <img
                  :src="exam.image"
                  alt=""
                  class="size-6 rounded-full bg-white object-contain p-0.5"
                >
                {{ t(`exams.${exam.key}.name`) }}
              </span>
              <h2 class="text-2xl font-extrabold sm:text-3xl">
                {{ t('app.greeting', { name: me?.name ?? '' }) }}
              </h2>
              <p class="max-w-md opacity-90">
                {{ t('home.prepSub') }}
              </p>
              <div class="flex flex-wrap gap-2 pt-1">
                <UButton
                  :label="t('home.takeTest')"
                  icon="i-lucide-clipboard-check"
                  to="/app/mocks"
                  size="xl"
                  color="success"
                  class="game"
                />
                <UButton
                  :label="t('app.start')"
                  icon="i-lucide-play"
                  size="xl"
                  color="neutral"
                  class="game bg-white text-primary-600 hover:bg-white/90"
                  :loading="busy === 'daily'"
                  data-testid="start-daily"
                  @click="start({ mode: 'daily' })"
                />
              </div>
            </div>
            <img
              src="/img/prep/hero-prep.webp"
              alt=""
              class="hidden w-56 shrink-0 sm:block lg:w-64"
            >
          </div>
        </section>

        <UCard :ui="{ body: 'flex h-full flex-col justify-between gap-3' }">
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-muted">{{ t('app.countdown') }}</span>
            <UButton
              icon="i-lucide-pencil"
              size="xs"
              color="neutral"
              variant="ghost"
              to="/app/settings"
              :aria-label="t('app.setDate')"
            />
          </div>
          <template v-if="daysLeft !== null && daysLeft >= 0">
            <p class="text-4xl font-bold text-highlighted tabular">
              {{ daysLeft }} <span class="text-base font-medium text-muted">{{ t('app.days') }}</span>
            </p>
            <UProgress
              :model-value="Math.max(0, 180 - daysLeft)"
              :max="180"
              size="sm"
            />
          </template>
          <UEmpty
            v-else
            icon="i-lucide-calendar-plus"
            :description="t('home.noDate')"
            :actions="[{ label: t('app.setDate'), to: '/app/settings', variant: 'soft' }]"
            variant="naked"
            size="sm"
            class="flex-1"
          />
        </UCard>

        <AdSlot
          placement="home_top"
          class="lg:col-span-3"
        />

        <section
          v-if="hub"
          class="tint-card tone-grape flex items-center gap-4 p-5 sm:gap-6 sm:p-6 lg:col-span-2"
          data-testid="home-daily"
        >
          <img
            src="/img/game/daily.webp"
            alt=""
            class="size-20 shrink-0 animate-bob sm:size-44"
          >
          <div class="min-w-0 flex-1 space-y-2.5">
            <h2 class="tint-ink text-xl font-extrabold sm:text-2xl">
              {{ t('contests.daily') }}
            </h2>
            <p class="text-sm text-toned">
              {{ hub.daily.mine?.finished ? t('home.dailyDone', { score: hub.daily.mine.score, rank: hub.daily.mine.rank ?? '—' }) : t('contests.dailyText', { n: hub.daily.size, s: hub.daily.seconds }) }}
            </p>
            <div class="flex flex-wrap items-center gap-2 pt-1">
              <UButton
                :label="hub.daily.mine?.finished ? t('contests.dailyResult') : t('contests.dailyStart')"
                :icon="hub.daily.mine?.finished ? 'i-lucide-chart-bar' : 'i-lucide-play'"
                size="lg"
                :loading="opening"
                @click="playDaily"
              />
              <span
                v-if="!hub.daily.mine?.finished"
                class="inline-flex items-center gap-1.5 rounded-full bg-default px-3 py-1 text-sm font-bold text-highlighted ring-[1.5px] ring-(--tone-ring)"
              >
                <img
                  src="/img/game/coin.webp"
                  alt=""
                  class="size-4"
                >
                {{ t('contests.reward', { n: hub.daily.coins }) }}
              </span>
              <span class="inline-flex items-center gap-1.5 rounded-full bg-default px-3 py-1 text-sm font-semibold text-muted ring-[1.5px] ring-(--tone-ring)">
                <UIcon
                  name="i-lucide-users"
                  class="size-4"
                />
                {{ t('contests.playersToday', { n: hub.daily.players }) }}
              </span>
            </div>
          </div>
        </section>

        <UCard :ui="{ body: 'space-y-4' }">
          <template #header>
            <div class="flex items-center justify-between">
              <h2 class="font-semibold text-highlighted">
                {{ t('nav2.quests') }}
              </h2>
              <UButton
                :label="t('app.seeAll')"
                to="/app/quests"
                size="xs"
                variant="link"
              />
            </div>
          </template>
          <QuestList
            v-if="game"
            :quests="game.quests"
          />
        </UCard>

        <UCard
          class="lg:col-span-2"
          :ui="{ body: 'space-y-1 p-2 sm:p-3' }"
        >
          <template #header>
            <div class="flex items-center justify-between">
              <h2 class="font-semibold text-highlighted">
                {{ t('app.plan') }}
              </h2>
              <UBadge
                :label="t('app.doneOf', { done: planDone, total: data?.plan.length ?? 0 })"
                variant="subtle"
                :color="planDone && planDone === data?.plan.length ? 'success' : 'neutral'"
              />
            </div>
          </template>
          <div
            v-for="p in data?.plan ?? []"
            :key="p.key + (p.topicId ?? '')"
            :class="[planMeta[p.key].tone, 'flex items-center gap-3 rounded-2xl p-3 transition-colors hover:bg-elevated/60']"
            :data-testid="`plan-${p.key}`"
          >
            <span
              class="grid size-11 shrink-0 place-items-center rounded-xl"
              :class="p.done ? 'bg-success/10 text-success' : 'bg-(--tone-soft) text-(--tone-ink) ring-[1.5px] ring-(--tone-ring)'"
            >
              <UIcon
                :name="p.done ? 'i-lucide-circle-check' : planMeta[p.key].icon"
                class="size-5"
              />
            </span>
            <div class="min-w-0 flex-1">
              <p
                class="truncate font-bold"
                :class="p.done ? 'text-muted line-through' : 'text-highlighted'"
              >
                {{ planMeta[p.key].title }}
              </p>
              <p class="truncate text-sm text-muted">
                {{ planDesc(p) }}
              </p>
            </div>
            <UButton
              :label="p.done ? t('home.again') : t('app.go')"
              :variant="p.done ? 'outline' : 'solid'"
              :color="p.done ? 'neutral' : 'primary'"
              trailing-icon="i-lucide-arrow-right"
              :loading="busy === (p.key === 'topic' ? `topic${p.topicId}` : p.key)"
              @click="runPlan(p)"
            />
          </div>
        </UCard>

        <UCard :ui="{ body: 'space-y-4' }">
          <template #header>
            <h2 class="font-semibold text-highlighted">
              {{ t('home.score') }}
            </h2>
          </template>
          <template v-if="data?.score.latest != null">
            <div class="flex items-end justify-between">
              <p class="text-4xl font-bold text-highlighted tabular">
                {{ Math.round(data.score.latest) }}<span class="text-xl font-medium text-muted">%</span>
              </p>
              <UBadge
                :label="t('home.testsN', { n: data.score.count })"
                size="lg"
                color="primary"
                variant="soft"
              />
            </div>
            <UProgress
              :model-value="data.score.latest"
              :max="MAX"
            />
            <div class="flex justify-between text-sm text-muted">
              <span>{{ t('home.best', { n: `${Math.round(data.score.best ?? 0)}%` }) }}</span>
              <span v-if="target">{{ t('app.target') }}: {{ target }}</span>
            </div>
            <UChart
              v-if="data.score.history.length > 1"
              type="line"
              :data="data.score.history.map((v, i) => ({ n: String(i + 1), score: v }))"
              index="n"
              :categories="[{ key: 'score', label: t('home.score') }]"
              :height="90"
              :x-axis="false"
              :y-axis="false"
              :grid="false"
              points
            />
          </template>
          <UEmpty
            v-else
            icon="i-lucide-clipboard-check"
            :title="t('app.noScore')"
            :description="t('app.mockDesc')"
            :actions="[{ label: t('app.nextMock'), to: '/app/mocks', trailingIcon: 'i-lucide-arrow-right' }]"
            variant="naked"
            size="sm"
          />
        </UCard>

        <AdSlot
          placement="home_feed"
          class="lg:col-span-3"
        />

        <UCard
          class="lg:col-span-2"
          :ui="{ body: 'space-y-4' }"
        >
          <template #header>
            <h2 class="font-semibold text-highlighted">
              {{ t('app.stats') }}
            </h2>
          </template>
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div
              v-for="s in stats"
              :key="s.label"
              :class="[s.tone, 'tint-card space-y-1 p-4']"
            >
              <UIcon
                :name="s.icon"
                class="tint-ink size-5"
              />
              <p class="text-2xl font-extrabold text-highlighted tabular">
                {{ s.value }}
              </p>
              <p class="text-xs font-semibold text-muted">
                {{ s.label }}
              </p>
            </div>
          </div>
          <UChart
            type="bar"
            :data="week"
            index="day"
            :categories="[{ key: 'solved', label: t('app.solved') }]"
            :height="180"
            :y-axis="false"
          />
        </UCard>

        <UCard :ui="{ body: 'space-y-4' }">
          <template #header>
            <div class="flex items-center justify-between">
              <h2 class="font-semibold text-highlighted">
                {{ t('home.weak') }}
              </h2>
              <UButton
                :label="t('app.seeAll')"
                to="/app/topics"
                size="xs"
                variant="link"
              />
            </div>
          </template>
          <div
            v-for="w in data?.weak ?? []"
            :key="w.id"
            class="flex items-center gap-3"
          >
            <div class="min-w-0 flex-1 space-y-1.5">
              <p class="truncate text-sm font-medium text-highlighted">
                {{ w.name }}
              </p>
              <UProgress
                :model-value="Math.round(w.level * 100)"
                size="sm"
                :color="w.level >= 0.7 ? 'success' : w.level >= 0.4 ? 'warning' : 'error'"
              />
            </div>
            <UButton
              icon="i-lucide-play"
              size="sm"
              variant="soft"
              :aria-label="t('app.toPractice')"
              :loading="busy === `topic${w.id}`"
              @click="start({ mode: 'topic', topicId: w.id }, `topic${w.id}`)"
            />
          </div>
        </UCard>

        <UCard
          class="lg:col-span-2"
          :ui="{ body: 'grid gap-3 sm:grid-cols-3' }"
        >
          <template #header>
            <div class="flex items-center justify-between">
              <h2 class="font-semibold text-highlighted">
                {{ t('contests.games') }}
              </h2>
              <UButton
                :label="t('nav2.contests')"
                to="/app/contests"
                size="xs"
                variant="link"
                trailing-icon="i-lucide-arrow-right"
              />
            </div>
          </template>
          <NuxtLink
            v-for="(g, i) in hub?.games ?? []"
            :key="g.key"
            :to="`/app/contests/game/${g.key}`"
            :class="[gameTones[i % gameTones.length], 'tint-card group flex flex-col items-center gap-1.5 p-4 text-center transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary']"
          >
            <img
              :src="`/img/game/${g.key}.webp`"
              alt=""
              class="size-16 transition-transform duration-200 group-hover:scale-105"
            >
            <span class="tint-ink font-extrabold">{{ t(`games.${g.key}.name`) }}</span>
            <span class="text-sm text-muted">{{ g.best !== null ? t('games.best', { n: g.best }) : t('games.new') }}</span>
          </NuxtLink>
        </UCard>

        <UCard :ui="{ body: 'p-2 sm:p-2' }">
          <template #header>
            <div class="flex items-center justify-between">
              <h2 class="font-semibold text-highlighted">
                {{ t('home.ranking') }}
              </h2>
              <UButton
                :label="t('app.seeAll')"
                to="/app/ranking"
                size="xs"
                variant="link"
              />
            </div>
          </template>
          <RankList
            v-if="topRows.length"
            :rows="topRows.map(r => ({ ...r, value: t('ranking.xp', { n: r.value }) }))"
            dense
          />
          <UEmpty
            v-else
            icon="i-lucide-trophy"
            :description="t('ranking.join')"
            variant="naked"
            size="sm"
          />
        </UCard>
      </div>
    </template>
  </UDashboardPanel>
</template>
