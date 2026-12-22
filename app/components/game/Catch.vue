<script setup lang="ts">
/**
 * Things drift down over the sea on parachutes; tap every right one. Nothing is lost by being slow:
 * what drifts away comes round again. With reduced motion they stand still in a grid.
 */
import { usePreferredReducedMotion } from '@vueuse/core'

const props = defineProps<{ round: CatchRound, done: { right: boolean } | null }>()
const emit = defineEmits<{ move: [Move] }>()
const sfx = useSfx()
const motion = usePreferredReducedMotion()
const still = computed(() => motion.value === 'reduce')
const CANOPIES = ['#7c3aed', '#f97316', '#0ea5a4', '#e11d48', '#2563eb']
const caught = ref<number[]>([])
const missed = ref<number[]>([])
const taps: number[] = []
const lanes = computed(() => (props.round.drops.some(d => d.label.length > 6) ? 3 : 4))
const need = computed(() => props.round.drops.filter(d => d.ok).length)

/** Each lane's drops are spread evenly over the clock, and lanes are out of step with each other. */
function at(i: number) {
  const n = props.round.drops.length
  const lane = i % lanes.value
  const phase = Math.floor(i / lanes.value) / Math.ceil((n - lane) / lanes.value) + lane * 0.37
  return { 'left': `calc(${(lane / lanes.value) * 100}% + 5px)`, 'width': `calc(${100 / lanes.value}% - 10px)`, '--at': `${-(phase % 1) * 11}s` }
}
function tap(i: number) {
  if (props.done || taps.includes(i)) return
  taps.push(i)
  if (!props.round.drops[i]!.ok) {
    sfx.play('wrong')
    missed.value.push(i)
    return
  }
  caught.value.push(i)
  if (caught.value.length === need.value) emit('move', [...taps])
  else sfx.play('tick')
}
</script>

<template>
  <div class="flex flex-1 flex-col gap-3">
    <div
      class="flex justify-center gap-2"
      role="img"
      :aria-label="`${caught.length}/${need}`"
    >
      <span
        v-for="n in need"
        :key="n"
        class="size-4 rounded-full border-2"
        :class="n <= caught.length ? 'border-correct bg-correct' : 'border-accented bg-default'"
      />
    </div>
    <div
      class="relative min-h-80 flex-1 overflow-hidden rounded-3xl bg-skyline"
      :class="still ? 'flex flex-wrap content-center justify-center gap-3 p-3' : ''"
    >
      <GameBackdrop />
      <!-- As tall as the sea, so falling by its own height takes a drop from top to bottom. -->
      <div
        v-for="(d, i) in round.drops"
        v-show="!caught.includes(i)"
        :key="i"
        class="pointer-events-none z-1"
        :class="still ? 'relative w-24' : 'game-fall absolute top-0 h-full'"
        :style="still ? undefined : at(i)"
      >
        <button
          type="button"
          class="pointer-events-auto flex w-full touch-manipulation flex-col items-center select-none focus-visible:outline-2 focus-visible:outline-primary"
          :class="missed.includes(i) ? 'opacity-45' : ''"
          :aria-label="d.label || d.emoji || $t('les.step.image')"
          :data-testid="`drop-${d.ok ? 'ok' : 'no'}-${i}`"
          @pointerdown="tap(i)"
          @click="tap(i)"
        >
          <svg
            width="60"
            height="42"
            viewBox="0 0 60 42"
            aria-hidden="true"
          >
            <path
              d="M4 23L24 42M56 23L36 42M20 22l7 20M40 22l-7 20"
              stroke="#6b6880"
              stroke-width="1.4"
            />
            <path
              d="M2 24C2 9 14 1 30 1s28 8 28 23c-5-4-10-4-14 0-4-4-10-5-14-5s-10 1-14 5c-4-4-9-4-14 0z"
              :fill="CANOPIES[i % CANOPIES.length]"
            />
            <path
              d="M16 24C17 11 23 1 30 1s13 10 14 23c-4-4-10-5-14-5s-10 1-14 5z"
              fill="white"
              opacity="0.35"
            />
          </svg>
          <span
            class="tile grid min-h-16 w-full place-items-center px-1 py-1.5"
            :class="missed.includes(i) ? 'border-error!' : ''"
          >
            <GameCard
              :face="d"
              :size="(d.emoji || d.image) && !d.label ? 'md' : 'sm'"
            />
          </span>
        </button>
      </div>
    </div>
  </div>
</template>
