<script setup lang="ts">
/** A sum and a keypad. A right answer counts as soon as it is typed; a wrong one can be erased or skipped. */
import { useEventListener } from '@vueuse/core'

const props = defineProps<{ item: SumItem, done: { move: ArcadeMove, right: boolean } | null }>()
const emit = defineEmits<{ move: [string] }>()
const { t } = useI18n()

const typed = ref('')
/** As many digits as the answer has, and they are not it. */
const off = computed(() => !props.done && typed.value.length >= props.item.answer.length)
function press(key: string) {
  if (props.done) return
  if (key === 'del') typed.value = typed.value.slice(0, -1)
  else if (key === 'skip') emit('move', '')
  else if (typed.value.length < Math.max(4, props.item.answer.length)) {
    typed.value += key
    if (typed.value === props.item.answer) emit('move', typed.value)
  }
}
useEventListener(window, 'keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return
  if (/^\d$/.test(e.key)) press(e.key)
  if (e.key === 'Backspace') press('del')
})
const parts = computed(() => props.item.show.split('?'))
const KEYS = ['7', '8', '9', '4', '5', '6', '1', '2', '3', 'del', '0', 'skip']
</script>

<template>
  <div class="flex flex-1 flex-col gap-4">
    <div class="flex min-h-36 flex-1 items-center justify-center">
      <p
        class="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 font-extrabold text-highlighted tabular"
        :class="item.show.length > 14 ? 'text-3xl' : 'text-4xl'"
        aria-live="polite"
        data-testid="ask"
      >
        <GameLabel :label="parts[0]!.trim()" />
        <span
          class="grid h-15 min-w-18 place-items-center rounded-2xl border-2 px-3"
          :class="done ? (done.right ? 'border-correct bg-jade-soft' : 'game-wrong border-error') : off ? 'border-error text-error' : 'border-primary bg-violet-soft text-primary'"
          data-testid="typed"
        >{{ done && !done.right ? item.answer : typed }}</span>
        <GameLabel
          v-if="parts[1]"
          :label="parts[1].trim()"
        />
      </p>
    </div>
    <div class="mx-auto grid w-full max-w-sm grid-cols-3 gap-2.5">
      <button
        v-for="k in KEYS"
        :key="k"
        type="button"
        class="tile grid min-h-13 place-items-center text-2xl font-extrabold text-highlighted tabular focus-visible:outline-2 focus-visible:outline-primary"
        :class="k === 'skip' ? 'text-sm! font-bold! text-muted!' : ''"
        :aria-label="k === 'del' ? t('g.games.erase') : undefined"
        :data-testid="`key-${k}`"
        @click="press(k)"
      >
        <UIcon
          v-if="k === 'del'"
          name="i-lucide-delete"
          class="size-6"
        />
        <template v-else>
          {{ k === 'skip' ? t('g.games.skip') : k }}
        </template>
      </button>
    </div>
  </div>
</template>
