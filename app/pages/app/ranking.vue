<script setup lang="ts">
/**
 * The ranking of this week and of all time, as in the app. The switch stays at the top; under it the
 * podium moves away slower than the list, which slides over it.
 */
import type { Ranked } from '~/components/RankPodium.vue'

definePageMeta({ layout: 'student', middleware: 'auth' })
const { t } = useI18n()
useSeoMeta({ title: () => t('nav2.ranking'), robots: 'noindex' })

interface Board { players: number, me: Ranked | null, rows: Ranked[] }
const period = ref<Period>('week')
// Both are loaded, so the switch shows the other one at once.
const load = (p: Period) => useFetch<Board>('/api/ranking', { query: { period: p }, key: `ranking-${p}` })
const [{ data: week }, { data: all }] = await Promise.all([load('week'), load('all')])
const data = computed(() => (period.value === 'week' ? week : all).value)

const tabs = computed(() => PERIODS.map(p => ({ label: t(`ranking.${p}`), value: p })))
const rows = computed(() => data.value?.rows ?? [])
const mine = computed(() => data.value?.me ?? null)
const outside = computed(() => (mine.value && !rows.value.some(r => r.me) ? mine.value : null))
const line = (r: Ranked) => ({ rank: r.rank, name: r.name, avatar: r.avatar ?? '🙂', value: t('ranking.xp', { n: r.xp }), me: r.me, sub: r.grade ? t('ranking.grade', { n: r.grade }) : undefined })

// ---------- Parallax: the panel's body scrolls, the podium follows at half the speed ----------
const stage = ref<HTMLElement | null>(null)
const y = ref(0)
const still = ref(false)
let body: HTMLElement | null = null
const read = () => { y.value = Math.max(0, body?.scrollTop ?? 0) }
onMounted(() => {
  still.value = matchMedia('(prefers-reduced-motion: reduce)').matches
  body = stage.value?.closest<HTMLElement>('[data-slot="body"]') ?? null
  body?.addEventListener('scroll', read, { passive: true })
})
onBeforeUnmount(() => body?.removeEventListener('scroll', read))
const move = computed(() => (still.value
  ? undefined
  : { transform: `translateY(${y.value * 0.5}px) scale(${1 - Math.min(0.14, y.value / 1800)})`, opacity: 1 - Math.min(0.7, y.value / 420) }))
</script>

<template>
  <UDashboardPanel
    id="ranking"
    :ui="{ body: 'gap-0 p-0 sm:p-0 bg-violet-soft max-lg:pb-16' }"
  >
    <template #header>
      <StudentNavbar :title="t('nav2.ranking')" />
      <div class="bg-violet-soft px-4 py-3">
        <UTabs
          v-model="period"
          :items="tabs"
          :content="false"
          variant="pill"
          class="mx-auto w-full max-w-xl"
          :ui="{ list: 'rounded-2xl bg-primary/15', indicator: 'rounded-xl bg-primary ring-0 shadow-none', trigger: 'h-11 text-base font-bold data-[state=inactive]:text-primary data-[state=active]:text-white' }"
          data-testid="period-tabs"
        />
      </div>
    </template>

    <template #body>
      <div
        ref="stage"
        class="shrink-0 overflow-hidden px-5"
      >
        <div
          class="mx-auto max-w-100 will-change-transform"
          :style="move"
        >
          <RankPodium
            :key="period"
            :top="rows.slice(0, 3)"
          />
        </div>
      </div>

      <div class="relative -mt-1 grow rounded-t-3xl bg-default px-3 pb-6 pt-4">
        <div class="mx-auto max-w-xl">
          <p
            class="px-3 pb-2 text-center text-sm text-muted"
            data-testid="my-rank"
          >
            <template v-if="!rows.length">
              {{ t('ranking.empty') }}. {{ t('ranking.emptyText') }}
            </template>
            <template v-else-if="mine">
              {{ t('ranking.youAre', { rank: mine.rank, n: data!.players, xp: mine.xp }) }}
            </template>
            <template v-else>
              {{ t('ranking.join') }}
            </template>
          </p>
          <RankList :rows="rows.slice(3).map(line)" />
        </div>
      </div>
      <!-- Beyond the list: the learner's own place stays in sight. -->
      <div
        v-if="outside"
        class="sticky bottom-0 border-t-2 border-default bg-default px-3"
      >
        <RankList
          :rows="[line(outside)]"
          class="mx-auto max-w-xl"
        />
      </div>
    </template>
  </UDashboardPanel>
</template>
