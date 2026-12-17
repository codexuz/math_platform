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
// Days, hours and minutes to the exam (Tashkent midnight). Ticks on the client only, so the
// server render and hydration agree.
const now = ref<number | null>(null)
onMounted(() => {
  now.value = Date.now()
  const id = setInterval(() => { now.value = Date.now() }, 30_000)
  onBeforeUnmount(() => clearInterval(id))
})
const countdown = computed(() => {
  const date = me.value?.goal.examDate
  if (!date) return null
  const left = Math.max(0, Date.parse(`${date}T00:00:00+05:00`) - (now.value ?? Date.parse(`${tashkentDay()}T00:00:00+05:00`)))
  const mins = Math.floor(left / 60_000)
  return [
    { n: Math.floor(mins / 1440), label: t('app.days') },
    { n: Math.floor(mins / 60) % 24, label: t('app.hours') },
    { n: mins % 60, label: t('app.mins') }
  ]
})
const examDay = computed(() => {
  const date = me.value?.goal.examDate
  return date ? new Date(`${date}T00:00:00Z`).toLocaleDateString(locale.value, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : null
})
const target = computed(() => me.value?.goal.target ?? null)
const exam = computed(() => examByKey(prepExam(me.value?.exam)) ?? EXAMS[0]!)

const planMeta = computed(() => ({
  daily: { kind: t('home.kindDaily'), tone: 'tone-violet', title: t('home.daily'), desc: t('home.dailyD') },
  topic: { kind: t('home.kindTopic'), tone: 'tone-sky', title: t('home.topic'), desc: '' },
  mistakes: { kind: t('home.kindMistakes'), tone: 'tone-rose', title: t('home.mistakes'), desc: '' },
  mock: { kind: t('home.kindMock'), tone: 'tone-orange', title: t('home.mock'), desc: t('home.mockD') }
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

const week = computed(() => (data.value?.week ?? []).map(d => ({ day: weekday(d.day, locale.value), solved: d.solved })))
const minutes = computed(() => Math.round((data.value?.month.seconds ?? 0) / 60))
const stats = computed(() => [
  { label: t('app.solved'), value: data.value?.month.solved ?? 0, icon: 'i-lucide-circle-check', tone: 'tone-grass' },
  { label: t('app.accuracy'), value: data.value?.month.accuracy == null ? '—' : `${data.value.month.accuracy}%`, icon: 'i-lucide-target', tone: 'tone-pink' },
  { label: t('app.time'), value: t('home.min', { n: minutes.value }), icon: 'i-lucide-clock', tone: 'tone-sky' },
  { label: t('app.active'), value: t('home.daysN', { n: data.value?.month.active ?? 0 }), icon: 'i-lucide-calendar-days', tone: 'tone-grape' }
])
</script>

<template>
  <UDashboardPanel id="home">
    <template #header>
      <StudentNavbar :title="t('app.home')" />
    </template>

    <template #body>
      <div class="mx-auto grid w-full max-w-6xl grid-cols-1 gap-x-6 gap-y-8 *:min-w-0 lg:grid-cols-3">
        <StoriesBar class="lg:col-span-3" />

        <!-- Greeting and today's session (left); exam countdown and score (right), as on Makon. -->
        <section
          class="grid grid-cols-1 items-center gap-8 *:min-w-0 lg:col-span-3 lg:grid-cols-[1.15fr_1fr]"
          data-testid="home-hero"
        >
          <div class="space-y-5">
            <img
              src="/img/game/mascot-wave.webp"
              alt=""
              class="size-24 animate-pop"
            >
            <div class="space-y-2">
              <h1 class="text-3xl font-bold text-highlighted sm:text-4xl">
                {{ t('app.greeting', { name: me?.name ?? '' }) }}
              </h1>
              <p class="max-w-md text-muted">
                {{ t('home.prepSub') }}
              </p>
            </div>
            <div class="flex flex-wrap gap-2.5">
              <UButton
                :label="t('app.start')"
                icon="i-lucide-play"
                size="lg"
                :loading="busy === 'daily'"
                data-testid="start-daily"
                @click="start({ mode: 'daily' })"
              />
              <UButton
                :label="t('home.takeTest')"
                trailing-icon="i-lucide-chevron-right"
                to="/app/mocks"
                size="lg"
                color="neutral"
                variant="outline"
              />
            </div>
          </div>

          <div class="space-y-4">
            <div class="flex flex-wrap items-start justify-between gap-4">
              <div class="min-w-0">
                <p class="text-sm font-medium text-highlighted">
                  {{ t('home.examOn', { exam: t(`exams.${exam.key}.name`) }) }}
                </p>
                <NuxtLink
                  to="/app/settings"
                  class="mt-0.5 inline-flex items-center gap-1.5 text-sm text-muted hover:text-highlighted"
                >
                  {{ examDay ?? t('home.takeLater') }}
                  <UIcon
                    name="i-lucide-pencil"
                    class="size-3.5"
                  />
                  <span class="sr-only">{{ t('app.setDate') }}</span>
                </NuxtLink>
              </div>
              <div
                v-if="countdown && daysLeft !== null && daysLeft >= 0"
                class="flex gap-5 text-center"
                data-testid="countdown"
              >
                <div
                  v-for="c in countdown"
                  :key="c.label"
                >
                  <p class="text-2xl font-semibold text-highlighted tabular">
                    {{ String(c.n).padStart(2, '0') }}
                  </p>
                  <p class="text-xs text-muted">
                    {{ c.label }}
                  </p>
                </div>
              </div>
            </div>

            <div class="relative flex overflow-hidden rounded-3xl bg-default ring-2 ring-primary-200 dark:ring-primary-900">
              <div class="relative z-10 flex flex-col justify-center gap-5 p-6">
                <div>
                  <p class="text-3xl font-semibold text-highlighted tabular">
                    {{ data?.score.latest != null ? `${Math.round(data.score.latest)}%` : '—' }}
                  </p>
                  <p class="text-sm text-muted">
                    {{ data?.score.latest != null ? t('home.scoreNow') : t('home.scoreNone') }}
                  </p>
                </div>
                <div>
                  <p class="text-3xl font-semibold text-highlighted tabular">
                    {{ target ?? '—' }}
                  </p>
                  <p class="text-sm text-muted">
                    {{ t('home.scoreGoal') }}
                  </p>
                </div>
              </div>
              <div class="relative min-h-44 flex-1 bg-linear-to-br from-primary-50 to-primary-100 dark:from-primary-950/60 dark:to-primary-900/40">
                <img
                  src="/img/score-stairs.webp"
                  alt=""
                  class="absolute inset-x-2 bottom-0 mx-auto max-h-[92%] w-auto object-contain"
                >
              </div>
            </div>
          </div>
        </section>

        <AdSlot
          placement="home_top"
          class="lg:col-span-3"
        />

        <!-- Analytics: four stat cards with vivid icons. -->
        <section class="space-y-4 lg:col-span-3">
          <div class="flex items-center justify-between gap-3">
            <h2 class="flex items-center gap-2 font-semibold text-highlighted">
              <UIcon
                name="i-lucide-layout-grid"
                class="size-5 text-muted"
              />
              {{ t('app.analytics') }}
              <span class="text-sm font-normal text-muted">{{ t('app.stats') }}</span>
            </h2>
            <UButton
              :label="t('app.seeAll')"
              to="/app/analytics"
              size="sm"
              color="neutral"
              variant="outline"
            />
          </div>
          <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div
              v-for="s in stats"
              :key="s.label"
              :class="[s.tone, 'tint-card flex items-center gap-3 p-4 sm:p-5']"
            >
              <span class="tone-chip size-10">
                <UIcon
                  :name="s.icon"
                  class="size-5"
                />
              </span>
              <div class="min-w-0">
                <p class="truncate text-sm text-muted">
                  {{ s.label }}
                </p>
                <p class="text-xl font-semibold text-highlighted tabular sm:text-2xl">
                  {{ s.value }}
                </p>
              </div>
            </div>
          </div>
        </section>

        <!-- Today's study plan: a list with round checks and a Start button per row. -->
        <section class="space-y-4 lg:col-span-2">
          <div class="flex items-center justify-between gap-3">
            <h2 class="flex items-center gap-2 font-semibold text-highlighted">
              <UIcon
                name="i-lucide-list-checks"
                class="size-5 text-muted"
              />
              {{ t('app.plan') }}
            </h2>
            <UBadge
              :label="t('app.doneOf', { done: planDone, total: data?.plan.length ?? 0 })"
              variant="subtle"
              :color="planDone && planDone === data?.plan.length ? 'success' : 'neutral'"
            />
          </div>
          <div class="divide-y divide-default overflow-hidden rounded-2xl bg-default ring-1 ring-default">
            <div
              v-for="p in data?.plan ?? []"
              :key="p.key + (p.topicId ?? '')"
              :class="[planMeta[p.key].tone, 'flex items-center gap-4 px-4 py-4 sm:px-5']"
              :data-testid="`plan-${p.key}`"
            >
              <span
                class="grid size-6 shrink-0 place-items-center rounded-full"
                :class="p.done ? 'bg-success-500 text-white' : 'ring-[1.5px] ring-accented'"
              >
                <UIcon
                  v-if="p.done"
                  name="i-lucide-check"
                  class="size-4"
                />
              </span>
              <div class="min-w-0 flex-1 space-y-1">
                <p
                  class="truncate font-medium"
                  :class="p.done ? 'text-muted line-through' : 'text-highlighted'"
                >
                  {{ planMeta[p.key].title }}
                </p>
                <p class="flex min-w-0 items-center gap-2 text-sm text-muted">
                  <span class="shrink-0 rounded-md bg-(--tone-soft) px-1.5 py-0.5 text-xs font-semibold text-(--tone-ink)">{{ planMeta[p.key].kind }}</span>
                  <span class="truncate">{{ planDesc(p) }}</span>
                </p>
              </div>
              <UButton
                :label="p.done ? t('home.again') : t('app.go')"
                trailing-icon="i-lucide-chevron-right"
                color="neutral"
                variant="outline"
                size="sm"
                :loading="busy === (p.key === 'topic' ? `topic${p.topicId}` : p.key)"
                @click="runPlan(p)"
              />
            </div>
          </div>
        </section>

        <section class="space-y-4">
          <div class="flex items-center justify-between gap-3">
            <h2 class="flex items-center gap-2 font-semibold text-highlighted">
              <UIcon
                name="i-lucide-target"
                class="size-5 text-muted"
              />
              {{ t('nav2.quests') }}
            </h2>
            <UButton
              :label="t('app.seeAll')"
              to="/app/quests"
              size="sm"
              color="neutral"
              variant="outline"
            />
          </div>
          <UCard :ui="{ body: 'space-y-4' }">
            <QuestList
              v-if="game"
              :quests="game.quests"
            />
          </UCard>
        </section>

        <!-- The daily contest: the one violet panel on the page. -->
        <section
          v-if="hub"
          class="bg-brand relative flex items-center gap-4 overflow-hidden rounded-3xl p-5 text-white sm:gap-6 sm:p-7 lg:col-span-2"
          data-testid="home-daily"
        >
          <img
            src="/img/game/daily.webp"
            alt=""
            class="size-20 shrink-0 rounded-2xl bg-white p-2 sm:size-32"
          >
          <div class="min-w-0 flex-1 space-y-2.5">
            <h2 class="text-xl font-bold sm:text-2xl">
              {{ t('contests.daily') }}
            </h2>
            <p class="text-sm text-white/85">
              {{ hub.daily.mine?.finished ? t('home.dailyDone', { score: hub.daily.mine.score, rank: hub.daily.mine.rank ?? '—' }) : t('contests.dailyText', { n: hub.daily.size, s: hub.daily.seconds }) }}
            </p>
            <div class="flex flex-wrap items-center gap-2 pt-1">
              <UButton
                :label="hub.daily.mine?.finished ? t('contests.dailyResult') : t('contests.dailyStart')"
                :icon="hub.daily.mine?.finished ? 'i-lucide-chart-bar' : 'i-lucide-play'"
                color="neutral"
                variant="outline"
                class="ring-0"
                :loading="opening"
                @click="playDaily"
              />
              <span
                v-if="!hub.daily.mine?.finished"
                class="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-sm font-semibold"
              >
                <img
                  src="/img/game/coin.webp"
                  alt=""
                  class="size-4"
                >
                {{ t('contests.reward', { n: hub.daily.coins }) }}
              </span>
              <span class="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-sm">
                <UIcon
                  name="i-lucide-users"
                  class="size-4"
                />
                {{ t('contests.playersToday', { n: hub.daily.players }) }}
              </span>
            </div>
          </div>
        </section>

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
              {{ t('app.solved') }}
            </h2>
          </template>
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

        <section class="space-y-4 lg:col-span-3">
          <div class="flex items-center justify-between gap-3">
            <h2 class="flex items-center gap-2 font-semibold text-highlighted">
              <UIcon
                name="i-lucide-gamepad-2"
                class="size-5 text-muted"
              />
              {{ t('contests.games') }}
            </h2>
            <UButton
              :label="t('nav2.contests')"
              to="/app/contests"
              size="sm"
              color="neutral"
              variant="outline"
            />
          </div>
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <NuxtLink
              v-for="g in hub?.games ?? []"
              :key="g.key"
              :to="`/app/contests/game/${g.key}`"
              class="tint-card group flex flex-col items-center gap-1 p-4 text-center transition-shadow hover:shadow-[inset_0_0_0_1px_var(--ui-color-primary-300),0_8px_20px_-12px_rgb(80_40_180/0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <img
                :src="`/img/game/${g.key}.webp`"
                alt=""
                class="size-16 transition-transform duration-200 group-hover:scale-105"
              >
              <span class="font-semibold text-highlighted">{{ t(`games.${g.key}.name`) }}</span>
              <span class="text-xs text-muted">{{ g.best !== null ? t('games.best', { n: g.best }) : t('games.new') }}</span>
            </NuxtLink>
          </div>
        </section>
      </div>
    </template>
  </UDashboardPanel>
</template>
