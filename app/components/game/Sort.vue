<script setup lang="ts">
/** Drag the card into its basket, or tap the basket. */
const props = defineProps<{ round: SortRound, done: { right: boolean } | null }>()
const emit = defineEmits<{ move: [Move] }>()
const { t } = useI18n()
const sfx = useSfx()
const moves = ref<number[]>([])
const card = computed(() => props.round.cards[moves.value.length])
const name = (b: string) => (b.startsWith('=') ? b.slice(1) : t(`g.bins.${b}`))

function put(bin: number) {
  if (props.done || !card.value) return
  sfx.play('tick')
  moves.value = [...moves.value, bin]
  if (moves.value.length === props.round.cards.length) emit('move', moves.value)
}

const bins = ref<HTMLElement[]>([])
const drag = ref<{ x: number, y: number, dx: number, dy: number } | null>(null)
const over = ref(-1)
const binAt = (x: number, y: number) => bins.value.findIndex((el) => {
  const r = el.getBoundingClientRect()
  return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom
})
function down(e: PointerEvent) {
  if (props.done) return
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  drag.value = { x: e.clientX, y: e.clientY, dx: 0, dy: 0 }
}
function move(e: PointerEvent) {
  if (!drag.value) return
  drag.value = { ...drag.value, dx: e.clientX - drag.value.x, dy: e.clientY - drag.value.y }
  over.value = binAt(e.clientX, e.clientY)
}
function up() {
  if (drag.value && over.value >= 0) put(over.value)
  drag.value = null
  over.value = -1
}
</script>

<template>
  <div class="flex flex-1 flex-col gap-3">
    <div class="relative z-10 flex min-h-44 flex-1 items-center justify-center">
      <span class="absolute top-0 text-sm text-muted tabular">{{ Math.min(moves.length + 1, round.cards.length) }}/{{ round.cards.length }}</span>
      <div
        v-if="card"
        :key="moves.length"
        class="tile game-in grid min-h-36 min-w-36 cursor-grab touch-none place-items-center rounded-3xl! border-b-8! px-5 py-4 active:cursor-grabbing"
        :class="drag ? 'shadow-xl' : 'transition-transform duration-300'"
        :style="{ transform: drag ? `translate(${drag.dx}px, ${drag.dy}px) rotate(${drag.dx / 18}deg)` : undefined }"
        data-testid="sort-card"
        @pointerdown="down"
        @pointermove="move"
        @pointerup="up"
        @pointercancel="drag = null"
      >
        <GameCard
          :face="card"
          size="lg"
        />
      </div>
    </div>
    <div class="flex gap-3">
      <button
        v-for="(b, k) in round.bins"
        :key="b"
        ref="bins"
        type="button"
        class="tile flex min-h-56 flex-1 flex-col rounded-3xl! border-b-8! bg-sand! p-2 focus-visible:outline-2 focus-visible:outline-primary"
        :class="over === k ? 'border-primary!' : ''"
        :disabled="!!done"
        :data-testid="`bin-${k}`"
        @click="put(k)"
      >
        <span class="w-full py-1 text-center font-bold leading-tight text-highlighted wrap-anywhere">{{ name(b) }}</span>
        <span class="flex w-full flex-1 flex-wrap content-start justify-center gap-1.5">
          <template
            v-for="(m, i) in moves"
            :key="i"
          >
            <span
              v-if="m === k"
              class="game-in flex items-center gap-1 rounded-lg border bg-default px-2 py-1 text-sm text-highlighted"
              :class="done ? (round.cards[i]!.bin === k ? 'border-correct bg-jade-soft!' : 'border-error') : 'border-accented'"
            >
              <WordPicture
                :image="round.cards[i]!.image"
                :emoji="round.cards[i]!.emoji"
                :class="round.cards[i]!.image ? 'size-6 rounded-md' : ''"
              />{{ round.cards[i]!.label }}
              <UIcon
                v-if="done"
                :name="round.cards[i]!.bin === k ? 'i-lucide-check' : 'i-lucide-x'"
                class="size-3.5"
                :class="round.cards[i]!.bin === k ? 'text-success' : 'text-error'"
              />
            </span>
          </template>
        </span>
      </button>
    </div>
  </div>
</template>
