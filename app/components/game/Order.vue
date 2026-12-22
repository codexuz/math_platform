<script setup lang="ts">
/** Put letters, characters or words in order. */
const props = defineProps<{ round: SpellRound, done: { right: boolean } | null }>()
defineEmits<{ move: [Move] }>()
const sfx = useSfx()
const placed = ref<number[]>([])
const tile = computed(() => (props.round.ask === 'sentence' ? 'h-12 px-4 text-lg' : 'h-14 min-w-12 px-2 text-2xl'))
function put(i: number) {
  sfx.play('tick')
  placed.value = placed.value.includes(i) ? placed.value.filter(x => x !== i) : [...placed.value, i]
}
</script>

<template>
  <div class="flex flex-1 flex-col justify-between gap-5">
    <div class="flex flex-1 flex-col justify-center">
      <div
        class="flex min-h-22 flex-wrap items-center justify-center gap-1.5 rounded-3xl border-2 border-dashed p-4"
        :dir="round.rtl ? 'rtl' : undefined"
        :class="done ? (done.right ? 'border-correct bg-jade-soft' : 'border-error bg-error/10') : 'border-accented bg-elevated'"
        data-testid="slots"
      >
        <button
          v-for="i in placed"
          :key="i"
          type="button"
          class="tile game-in grid place-items-center font-extrabold text-highlighted focus-visible:outline-2 focus-visible:outline-primary"
          :class="tile"
          :disabled="!!done"
          @click="put(i)"
        >
          {{ round.tiles[i] }}
        </button>
      </div>
    </div>
    <div class="space-y-5">
      <div
        class="flex min-h-32 flex-wrap content-start justify-center gap-2"
        :dir="round.rtl ? 'rtl' : undefined"
      >
        <button
          v-for="(x, i) in round.tiles"
          :key="i"
          type="button"
          class="tile grid place-items-center font-extrabold text-highlighted focus-visible:outline-2 focus-visible:outline-primary"
          :class="[tile, placed.includes(i) ? 'opacity-20' : '']"
          :disabled="placed.includes(i) || !!done"
          :data-testid="`tile-${i}`"
          @click="put(i)"
        >
          {{ x }}
        </button>
      </div>
      <GameCheck
        v-if="!done"
        :ready="placed.length > 0"
        :clearable="placed.length > 0"
        @clear="placed = []"
        @check="$emit('move', placed)"
      />
    </div>
  </div>
</template>
