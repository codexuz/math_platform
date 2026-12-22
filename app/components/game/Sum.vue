<script setup lang="ts">
/**
 * Lay pieces across the gap until the bridge is exactly as long. Every piece is as long as its
 * number, so a wrong bridge is visibly short or hangs over the edge.
 */
const props = defineProps<{ round: SumRound, done: { right: boolean } | null }>()
defineEmits<{ move: [Move] }>()
const sfx = useSfx()
const TONES = ['bg-violet-600', 'bg-orange-700', 'bg-jade-600', 'bg-[#1877b8]', 'bg-rose-600']
const laid = ref<number[]>([])
const values = computed(() => [...new Set(props.round.tiles.map(t => t.value))].sort((a, b) => b - a))
const tone = (v: number) => TONES[values.value.indexOf(v) % TONES.length]!
const length = computed(() => laid.value.reduce((n, i) => n + props.round.tiles[i]!.value, 0))
/** The gap takes 78% of the width, so a bridge that is too long can be seen to be. */
const share = (v: number) => (v / props.round.total) * 78
function lay(i: number) {
  sfx.play('tick')
  laid.value = laid.value.includes(i) ? laid.value.filter(x => x !== i) : [...laid.value, i]
}
</script>

<template>
  <div class="flex flex-1 flex-col justify-between gap-5">
    <div class="flex flex-1 flex-col justify-center">
      <div class="overflow-hidden rounded-3xl bg-skyline pt-6 pb-4">
        <div
          class="flex h-16 items-end px-3 transition-all"
          :class="done?.right ? 'justify-end' : 'justify-start'"
        >
          <img
            :src="done ? (done.right ? '/img/mascot-cheer.webp' : '/img/game/mascot-oops.webp') : '/img/mascot.webp'"
            alt=""
            class="size-15 object-contain"
          >
        </div>
        <div class="relative h-13">
          <div
            class="absolute left-[11%] top-0 flex h-8.5 w-full"
            data-testid="bridge"
          >
            <button
              v-for="i in laid"
              :key="i"
              type="button"
              class="game-drop-in h-full shrink-0 p-px"
              :style="{ width: `max(3px, ${share(round.tiles[i]!.value)}%)` }"
              :disabled="!!done"
              :aria-label="round.tiles[i]!.label"
              @click="lay(i)"
            >
              <span
                class="grid size-full place-items-center overflow-hidden rounded-md text-sm font-bold text-white"
                :class="tone(round.tiles[i]!.value)"
              >{{ share(round.tiles[i]!.value) > 7 ? round.tiles[i]!.label : '' }}</span>
            </button>
          </div>
          <span class="absolute bottom-0 left-0 top-8.5 w-[11%] rounded-tr-xl bg-island" />
          <span class="absolute bottom-0 right-0 top-8.5 w-[11%] rounded-tl-xl bg-island" />
        </div>
        <div class="flex h-13.5 bg-sea">
          <span class="w-[11%] bg-island" />
          <span class="relative grid flex-1 place-items-center">
            <span class="absolute inset-x-0 top-2 h-0.5 bg-white/60" />
            <GameCard
              :face="{ label: round.label }"
              size="sm"
            />
          </span>
          <span class="w-[11%] bg-island" />
        </div>
      </div>
    </div>
    <div class="space-y-5">
      <div class="flex min-h-32 flex-wrap content-start justify-center gap-2">
        <button
          v-for="(p, i) in round.tiles"
          :key="i"
          type="button"
          class="grid h-14 min-w-14 touch-manipulation place-items-center rounded-xl border-b-4 border-black/20 px-3 text-lg font-extrabold text-white select-none focus-visible:outline-3 focus-visible:outline-primary focus-visible:outline-offset-2"
          :class="[tone(p.value), laid.includes(i) ? 'opacity-15' : 'active:translate-y-0.5']"
          :disabled="laid.includes(i) || !!done || length > round.total * 1.2"
          :aria-label="p.label"
          :data-testid="`tile-${i}`"
          @click="lay(i)"
        >
          <span
            v-if="p.label.includes('/')"
            class="flex flex-col items-center text-base leading-tight"
          >
            <span>{{ p.label.split('/')[0] }}</span>
            <span class="h-0.5 w-5 bg-white" />
            <span>{{ p.label.split('/')[1] }}</span>
          </span>
          <template v-else>
            {{ p.label }}
          </template>
        </button>
      </div>
      <GameCheck
        v-if="!done"
        :ready="laid.length > 0"
        :clearable="laid.length > 0"
        @clear="laid = []"
        @check="$emit('move', laid)"
      />
    </div>
  </div>
</template>
