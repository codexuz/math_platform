<script setup lang="ts">
/** Slide the marker to where the number belongs on the line: drag, tap, or the arrow keys. */
const props = defineProps<{ round: PlaceRound, done: { right: boolean } | null }>()
const emit = defineEmits<{ move: [Move] }>()
const sfx = useSfx()
const step = ref<number | null>(null)
/** Where the finger is while it drags, as a share of the line. */
const at = ref<number | null>(null)
const line = ref<HTMLElement | null>(null)
const share = computed(() => at.value ?? (step.value ?? 0) / props.round.steps)
const place = (v: number) => ((v - props.round.from) / (props.round.to - props.round.from)) * 100
const big = (i: number) => i === 0 || i === props.round.steps || i * 2 === props.round.steps

function follow(e: PointerEvent) {
  const r = line.value!.getBoundingClientRect()
  at.value = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
}
function down(e: PointerEvent) {
  if (props.done) return
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  follow(e)
}
function set(s: number) {
  step.value = Math.min(props.round.steps, Math.max(0, s))
  sfx.play('tick')
}
function up() {
  if (at.value === null) return
  set(Math.round(at.value * props.round.steps))
  at.value = null
}
function key(e: KeyboardEvent) {
  const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
  if (!d || props.done) return
  e.preventDefault()
  set((step.value ?? 0) + d)
}
const check = () => emit('move', props.round.from + (step.value! / props.round.steps) * (props.round.to - props.round.from))
</script>

<template>
  <div class="flex flex-1 flex-col justify-between gap-5">
    <div class="flex flex-1 flex-col justify-center">
      <div
        class="relative flex h-72 cursor-pointer touch-none flex-col justify-end overflow-hidden rounded-3xl bg-skyline px-6 pb-14 select-none focus-visible:outline-3 focus-visible:outline-primary"
        role="slider"
        tabindex="0"
        :aria-label="`${round.ends[0]} – ${round.ends[1]}`"
        aria-valuemin="0"
        :aria-valuemax="round.steps"
        :aria-valuenow="step ?? 0"
        data-testid="number-line"
        @pointerdown="down"
        @pointermove="at !== null && follow($event)"
        @pointerup="up"
        @pointercancel="at = null"
        @keydown="key"
      >
        <GameBackdrop :sea="104" />
        <div
          ref="line"
          class="pointer-events-none relative h-10"
        >
          <span class="absolute inset-x-0 top-4.5 h-[5px] rounded-full bg-inverted" />
          <span
            v-for="i in round.steps + 1"
            :key="i"
            class="absolute w-[3px] -translate-x-1/2 rounded-full bg-inverted"
            :class="big(i - 1) ? 'top-1.5 h-[29px]' : 'top-3 h-[17px]'"
            :style="{ left: `${((i - 1) / round.steps) * 100}%` }"
          />
          <span
            v-for="(e, k) in round.ends"
            :key="k"
            class="absolute top-10 -translate-x-1/2 font-bold whitespace-nowrap text-highlighted"
            :style="{ left: `${k * 100}%` }"
          >{{ e }}</span>
          <span
            v-if="done"
            class="game-in absolute top-9.5 z-1 -translate-x-1/2 rounded-lg bg-jade-600 px-2 py-0.5 font-extrabold whitespace-nowrap text-white"
            :style="{ left: `${place(round.value)}%` }"
          >{{ round.label }}</span>
          <svg
            viewBox="0 0 24 24"
            class="absolute -top-[34px] size-12 -translate-x-1/2"
            :class="at === null ? 'transition-[left] duration-200' : ''"
            :style="{ left: `${share * 100}%` }"
            :fill="done ? (done.right ? '#05804a' : '#e11d48') : '#7c3aed'"
            stroke="white"
            stroke-width="1.5"
            data-testid="marker"
          >
            <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
            <circle
              cx="12"
              cy="10"
              r="3"
              fill="white"
            />
          </svg>
        </div>
      </div>
    </div>
    <GameCheck
      v-if="!done"
      :ready="step !== null"
      @check="check"
    />
  </div>
</template>
