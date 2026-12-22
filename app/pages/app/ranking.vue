<script setup lang="ts">
/** Ranking (Ziyoly style): students by XP today, this week, month or year, with a podium. */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t } = useI18n()
useSeoMeta({ title: () => t('nav2.ranking'), robots: 'noindex' })

interface Row { userId: number, name: string, avatar: string | null, grade: number | null, xp: number, rank: number, me: boolean }
interface Ranking { period: Period, from: string, players: number, me: Row | null, rows: Row[] }
const period = ref<Period>('week')
const { data, status } = await useFetch<Ranking>('/api/ranking', { query: { period }, key: 'ranking' })

const tabs = computed(() => PERIODS.map(p => ({ label: t(`ranking.${p}`), value: p })))
const top = computed(() => data.value?.rows.slice(0, 3) ?? [])
// Podium order on screen: 2nd, 1st, 3rd.
const podium = computed(() => [top.value[1], top.value[0], top.value[2]].filter(Boolean) as Row[])
const rest = computed(() => (data.value?.rows ?? []).slice(3))
const meOutside = computed(() => data.value?.me && !data.value.rows.some(r => r.me) ? data.value.me : null)
const sub = (r: Row) => (r.grade ? t('ranking.grade', { n: r.grade }) : undefined)
const RING: Record<number, string> = { 1: 'ring-amber-400', 2: 'ring-primary-500', 3: 'ring-rose-400' }
</script>

<template>
  <UDashboardPanel id="ranking">
    <template #header>
      <StudentNavbar :title="t('nav2.ranking')" />
      <UDashboardToolbar>
        <UTabs
          v-model="period"
          :items="tabs"
          :content="false"
          variant="pill"
          size="md"
          class="w-full sm:w-auto"
          data-testid="period-tabs"
        />
      </UDashboardToolbar>
    </template>

    <template #body>
      <div class="mx-auto w-full max-w-3xl space-y-6">
        <section class="tint-card tone-sun flex items-center gap-4 p-5 sm:p-6">
          <div class="flex-1 space-y-1">
            <h2 class="tint-ink text-2xl font-extrabold">
              {{ t('ranking.title') }}
            </h2>
            <p class="text-sm text-toned">
              {{ t('ranking.sub') }}
            </p>
            <p
              v-if="data?.me"
              class="pt-1 font-extrabold text-highlighted"
              data-testid="my-rank"
            >
              {{ t('ranking.youAre', { rank: data.me.rank, n: data.players, xp: data.me.xp }) }}
            </p>
            <p
              v-else
              class="pt-1 font-bold text-toned"
            >
              {{ t('ranking.join') }}
            </p>
          </div>
          <img
            src="/img/game/podium.webp"
            alt=""
            class="size-24 shrink-0 sm:size-28"
          >
        </section>

        <UEmpty
          v-if="status !== 'pending' && !data?.rows.length"
          icon="i-lucide-trophy"
          :title="t('ranking.empty')"
          :description="t('ranking.emptyText')"
          :actions="[EXAM_PREP ? { label: t('nav2.contests'), to: '/app/contests' } : { label: t('g.tabs.map'), to: '/app' }]"
        />

        <template v-else>
          <!-- The podium: 3D blocks side by side on a soft floor shadow. -->
          <div
            v-if="podium.length"
            class="relative flex items-end justify-center pb-3"
            data-testid="podium"
          >
            <div
              class="pointer-events-none absolute inset-x-[12%] bottom-0 h-6 rounded-[50%] bg-ink/15 blur-md dark:bg-black/50"
              aria-hidden="true"
            />
            <div
              v-for="r in podium"
              :key="r.userId"
              class="relative flex w-28 flex-col items-center gap-2 sm:w-40"
            >
              <UChip
                :text="r.rank"
                size="3xl"
                :color="r.rank === 1 ? 'warning' : r.rank === 2 ? 'primary' : 'error'"
                position="bottom-right"
                :ui="{ base: 'font-extrabold px-1.5' }"
              >
                <UAvatar
                  :text="r.avatar ?? undefined"
                  :alt="r.name"
                  :size="r.rank === 1 ? '3xl' : '2xl'"
                  class="ring-4"
                  :class="RING[r.rank]"
                />
              </UChip>
              <p
                class="w-full truncate px-1 text-center text-sm font-extrabold text-highlighted"
                :class="r.me ? 'text-primary' : ''"
              >
                {{ r.name }}
              </p>
              <UBadge
                :label="t('ranking.xp', { n: r.xp })"
                color="neutral"
                variant="soft"
                class="tabular"
              />
              <PodiumBlock
                :rank="r.rank"
                class="mt-1"
              />
            </div>
          </div>

          <UCard
            v-if="rest.length || meOutside"
            :ui="{ body: 'p-0 sm:p-0' }"
          >
            <RankList :rows="rest.map(r => ({ rank: r.rank, name: r.name, avatar: r.avatar, value: t('ranking.xp', { n: r.xp }), me: r.me, sub: sub(r) }))" />
            <template v-if="meOutside">
              <USeparator
                icon="i-lucide-ellipsis"
                class="my-1"
              />
              <RankList :rows="[{ rank: meOutside.rank, name: meOutside.name, avatar: meOutside.avatar, value: t('ranking.xp', { n: meOutside.xp }), me: true, sub: sub(meOutside) }]" />
            </template>
          </UCard>
        </template>
      </div>
    </template>
  </UDashboardPanel>
</template>
