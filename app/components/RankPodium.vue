<script setup lang="ts">
/** The three best on a violet podium, as in the app: three blocks (shared/look.ts) drawn in SVG, with their tops in sight. */
import { PODIUM, PODIUM_STEPS } from '#shared/look'

export interface Ranked { userId: number, name: string, avatar: string | null, grade: number | null, xp: number, rank: number, me: boolean }
const props = defineProps<{ /** Up to three, best first. */ top: Ranked[] }>()
const { t } = useI18n()
const id = useId()
const people = computed(() => PODIUM_STEPS.flatMap((s) => {
  const p = props.top[s.rank - 1]
  return p ? [{ ...p, step: s }] : []
}))
const pct = (n: number, of: number) => `${(n / of) * 100}%`
</script>

<template>
  <div
    class="w-full pt-31"
    data-testid="podium"
  >
    <div class="relative">
      <svg
        :viewBox="`0 0 ${PODIUM.width} ${PODIUM.height}`"
        class="block h-auto w-full"
        aria-hidden="true"
      >
        <defs>
          <template
            v-for="s in PODIUM_STEPS"
            :key="s.rank"
          >
            <linearGradient
              v-for="[part, paint] in ([['top', s.topPaint], ['front', s.frontPaint]] as const)"
              :id="`${id}-${part}-${s.rank}`"
              :key="part"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0"
                :stop-color="paint[0]"
              />
              <stop
                offset="1"
                :stop-color="paint[1]"
              />
            </linearGradient>
          </template>
        </defs>
        <ellipse
          :cx="PODIUM.width / 2"
          cy="180"
          :rx="PODIUM.width / 2"
          ry="10"
          fill="#2e1065"
          opacity="0.18"
        />
        <g
          v-for="s in PODIUM_STEPS"
          :key="s.rank"
          font-size="44"
          font-weight="800"
          text-anchor="middle"
        >
          <path
            :d="s.top"
            :fill="`url(#${id}-top-${s.rank})`"
          />
          <path
            :d="s.front"
            :fill="`url(#${id}-front-${s.rank})`"
          />
          <rect
            :x="s.x"
            :y="s.y"
            :width="s.w"
            height="3"
            fill="white"
            opacity="0.4"
          />
          <text
            :x="s.x + s.w / 2"
            :y="s.y + 53"
            fill="#2e1065"
            opacity="0.45"
          >{{ s.rank }}</text>
          <text
            :x="s.x + s.w / 2"
            :y="s.y + 50"
            fill="white"
          >{{ s.rank }}</text>
        </g>
      </svg>
      <div
        v-for="p in people"
        :key="`${p.step.rank}-${p.userId}`"
        class="absolute flex flex-col items-center px-1 pb-1 text-center"
        :style="{ left: pct(p.step.x, PODIUM.width), width: pct(p.step.w, PODIUM.width), bottom: pct(PODIUM.height - p.step.back, PODIUM.height) }"
        :data-testid="`podium-${p.step.rank}`"
      >
        <span class="sr-only">{{ p.step.rank }}.</span>
        <svg
          v-if="p.step.rank === 1"
          viewBox="0 0 24 24"
          class="size-6 fill-amber-400 stroke-amber-400"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        ><path d="M11.56 3.27a.5.5 0 0 1 .88 0L15.4 8.87a1 1 0 0 0 1.51.3L21.18 5.5a.5.5 0 0 1 .8.52l-2.84 10.25a1 1 0 0 1-.95.73H5.81a1 1 0 0 1-.96-.73L2.02 6.02a.5.5 0 0 1 .8-.52l4.27 3.66a1 1 0 0 0 1.52-.29zM5 21h14" /></svg>
        <span
          class="grid place-items-center rounded-full border-4 bg-default leading-none"
          :class="[p.step.rank === 1 ? 'size-16 text-3xl' : 'size-13 text-2xl', p.me ? 'border-success' : 'border-primary']"
          aria-hidden="true"
        >{{ p.avatar ?? '🙂' }}</span>
        <span class="mt-0.5 w-full truncate text-sm font-bold leading-tight text-highlighted">{{ p.name }}</span>
        <span class="text-xs font-semibold leading-tight text-primary tabular">{{ t('ranking.xp', { n: p.xp }) }}</span>
      </div>
    </div>
  </div>
</template>
