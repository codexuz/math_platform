<script setup lang="ts">
/** Put words into a sentence, or numbers from the smallest. Tapped pieces go up onto the lines; tapped again, they come back. */
const props = defineProps<{ round: OrderRound, done: { right: boolean } | null }>()
const emit = defineEmits<{ move: [Move] }>()
const sfx = useSfx()
const placed = ref<number[]>([])
const numbers = computed(() => props.round.ask === 'ascending')
const ready = computed(() => (numbers.value ? placed.value.length === props.round.tiles.length : placed.value.length > 0))
function put(i: number) {
  if (props.done) return
  sfx.play('tick')
  placed.value = placed.value.includes(i) ? placed.value.filter(x => x !== i) : [...placed.value, i]
}
</script>

<template>
  <div class="flex flex-1 flex-col justify-between gap-5">
    <div class="space-y-5">
      <div
        class="game-lines flex min-h-28 flex-wrap content-start items-center gap-x-2 px-1"
        :class="[done ? (done.right ? 'text-success' : 'text-error') : '', numbers ? 'justify-center' : '']"
        :dir="round.rtl ? 'rtl' : undefined"
        data-testid="slots"
      >
        <template
          v-for="(i, k) in placed"
          :key="i"
        >
          <span
            v-if="numbers && k"
            class="text-xl font-bold text-muted"
            aria-hidden="true"
          >&lt;</span>
          <button
            type="button"
            class="tile game-in my-1.5 grid min-h-11 place-items-center px-3.5 text-lg font-semibold text-highlighted focus-visible:outline-2 focus-visible:outline-primary"
            :class="done ? (done.right ? 'tile-ok' : 'tile-bad') : ''"
            :disabled="!!done"
            @click="put(i)"
          >
            <GameLabel :label="round.tiles[i]!" />
          </button>
        </template>
      </div>
      <div
        class="flex flex-wrap justify-center gap-2"
        :dir="round.rtl ? 'rtl' : undefined"
      >
        <button
          v-for="(x, i) in round.tiles"
          :key="i"
          type="button"
          class="tile grid min-h-12 place-items-center px-4 text-lg font-semibold focus-visible:outline-2 focus-visible:outline-primary"
          :class="placed.includes(i) ? 'border-transparent! bg-elevated! text-transparent' : 'text-highlighted'"
          :disabled="placed.includes(i) || !!done"
          :aria-hidden="placed.includes(i) || undefined"
          :data-testid="`tile-${i}`"
          @click="put(i)"
        >
          <GameLabel :label="x" />
        </button>
      </div>
    </div>
    <GameCheck
      v-if="!done"
      :ready="ready"
      :clearable="placed.length > 0"
      @clear="placed = []"
      @check="emit('move', placed)"
    />
  </div>
</template>
