<script setup lang="ts">
/** Right or wrong: a card to swipe to the right or to the left, or to answer with the buttons or arrow keys. */
import { useEventListener } from '@vueuse/core'

const props = defineProps<{ item: ClaimItem, done: { move: ArcadeMove, right: boolean } | null }>()
const emit = defineEmits<{ move: [number] }>()
const { t } = useI18n()

/** How far a card is dragged before letting go answers. */
const FAR = 100
const dx = ref(0)
let from: number | null = null
const answer = (v: 0 | 1) => { if (!props.done) emit('move', v) }
function down(e: PointerEvent) {
  if (props.done) return
  from = e.clientX
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
const move = (e: PointerEvent) => { if (from !== null) dx.value = e.clientX - from }
function up() {
  if (from === null) return
  from = null
  if (Math.abs(dx.value) >= FAR) answer(dx.value > 0 ? 1 : 0)
  dx.value = 0
}
useEventListener(window, 'keydown', (e) => {
  if (e.repeat) return
  if (e.key === 'ArrowRight') answer(1)
  if (e.key === 'ArrowLeft') answer(0)
})
const leaning = computed(() => Math.abs(dx.value) > 24 ? (dx.value > 0 ? 'right' : 'left') : null)
</script>

<template>
  <div class="flex flex-1 flex-col gap-4">
    <div class="flex min-h-64 flex-1 items-center justify-center overflow-hidden py-2">
      <div
        class="flex min-h-56 w-full max-w-sm cursor-grab touch-pan-y flex-col items-center justify-center gap-3 rounded-3xl border-2 border-b-4 bg-default p-6 text-center select-none"
        :class="[
          done ? (done.right ? 'border-correct bg-jade-soft' : 'game-wrong border-error') : leaning === 'right' ? 'border-correct' : leaning === 'left' ? 'border-error' : 'border-accented',
          dx ? '' : 'transition-transform duration-200'
        ]"
        :style="{ transform: `translateX(${dx}px) rotate(${dx / 24}deg)` }"
        data-testid="claim"
        @pointerdown="down"
        @pointermove="move"
        @pointerup="up"
        @pointercancel="up"
      >
        <p
          class="font-extrabold text-highlighted wrap-anywhere"
          :class="item.text.length > 24 ? 'text-xl' : 'text-3xl'"
        >
          <GameLabel :label="item.text" />
        </p>
        <p
          v-if="item.sub"
          class="text-lg text-toned wrap-anywhere"
        >
          {{ item.sub }}
        </p>
        <p
          v-if="done && !done.right"
          class="rounded-xl bg-default px-3 py-2 font-bold text-highlighted wrap-anywhere"
          role="status"
          data-testid="fix"
        >
          {{ item.right ? t('g.games.wasRight') : t('g.games.was', { text: item.fix }) }}
        </p>
      </div>
    </div>
    <div class="grid grid-cols-2 gap-3">
      <UButton
        :label="t('g.games.wrong')"
        icon="i-lucide-x"
        color="error"
        size="xl"
        block
        :aria-disabled="!!done"
        data-testid="say-wrong"
        @click="answer(0)"
      />
      <UButton
        :label="t('g.games.right')"
        icon="i-lucide-check"
        color="success"
        size="xl"
        block
        :aria-disabled="!!done"
        data-testid="say-right"
        @click="answer(1)"
      />
    </div>
  </div>
</template>
