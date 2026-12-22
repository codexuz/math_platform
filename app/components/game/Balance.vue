<script setup lang="ts">
/**
 * Add weights to the right pan so both sides weigh the same. The beam is held level until the move
 * is handed in, then let go: it tips to the heavier side, or stays level.
 */
const props = defineProps<{ round: BalanceRound, done: { right: boolean } | null }>()
defineEmits<{ move: [Move] }>()
const sfx = useSfx()
const ARM = 92
const on = ref<number[]>([])
const right = computed(() => on.value.reduce((n, i) => n + props.round.weights[i]!, props.round.rightValue))
const tilt = computed(() => {
  const diff = right.value - props.round.leftValue
  return props.done ? Math.sign(diff) * Math.min(14, 5 + Math.abs(diff)) : 0
})
const drop = computed(() => Math.sin((tilt.value * Math.PI) / 180) * ARM)
function put(i: number) {
  sfx.play('tick')
  on.value = on.value.includes(i) ? on.value.filter(x => x !== i) : [...on.value, i]
}
const swing = 'transition-transform delay-150 duration-900 ease-[cubic-bezier(0.34,1.8,0.64,1)] motion-reduce:transition-none'
const pan = 'mt-1 h-3 w-36 rounded-b-full bg-inverted'
</script>

<template>
  <div class="flex flex-1 flex-col justify-between gap-5">
    <div class="flex flex-1 items-center justify-center">
      <div class="relative h-62 w-80">
        <span class="absolute left-[157px] top-14.5 h-42.5 w-1.5 rounded-full bg-inverted" />
        <span class="absolute left-[115px] top-56 h-3.5 w-22.5 rounded-t-2xl bg-inverted" />
        <span
          class="absolute left-[68px] top-14.5 h-2 w-46 rounded-full bg-primary"
          :class="swing"
          :style="{ transform: `rotate(${tilt}deg)` }"
        />
        <span class="absolute left-[151px] top-[53px] size-4.5 rounded-full bg-xp" />
        <div
          class="absolute left-[-4px] top-16.5 flex w-36 flex-col items-center"
          :class="swing"
          :style="{ transform: `translateY(${-drop}px)` }"
        >
          <span class="h-12 w-0.5 bg-accented" />
          <span class="flex min-h-12 items-end"><span class="rounded-xl bg-orange-700 px-4 py-2 text-xl font-extrabold text-white">{{ round.left }}</span></span>
          <span :class="pan" />
        </div>
        <div
          class="absolute left-[180px] top-16.5 flex w-36 flex-col items-center"
          :class="swing"
          :style="{ transform: `translateY(${drop}px)` }"
        >
          <span class="h-12 w-0.5 bg-accented" />
          <span
            class="flex min-h-12 flex-wrap-reverse items-end justify-center gap-1"
            data-testid="right-pan"
          >
            <span
              v-if="round.right"
              class="rounded-xl bg-orange-700 px-3 py-2 text-xl font-extrabold text-white"
            >{{ round.right }}</span>
            <button
              v-for="i in on"
              :key="i"
              type="button"
              class="game-drop-in rounded-xl bg-violet-600 px-3 py-2 text-xl font-extrabold text-white"
              :disabled="!!done"
              @click="put(i)"
            >{{ round.weights[i] }}</button>
          </span>
          <span :class="pan" />
        </div>
      </div>
    </div>
    <div class="space-y-5">
      <div class="flex flex-wrap justify-center gap-3">
        <button
          v-for="(n, i) in round.weights"
          :key="i"
          type="button"
          class="h-14 min-w-14 touch-manipulation rounded-2xl border-b-4 border-violet-800 bg-violet-600 px-3 text-xl font-extrabold text-white select-none focus-visible:outline-3 focus-visible:outline-primary focus-visible:outline-offset-2"
          :class="on.includes(i) ? 'opacity-20' : 'active:translate-y-0.5'"
          :disabled="on.includes(i) || on.length >= 3 || !!done"
          :data-testid="`weight-${i}`"
          @click="put(i)"
        >
          {{ n }}
        </button>
      </div>
      <GameCheck
        v-if="!done"
        :ready="on.length > 0"
        :clearable="on.length > 0"
        @clear="on = []"
        @check="$emit('move', on)"
      />
    </div>
  </div>
</template>
