<script setup lang="ts">
/**
 * One of a few answers. In the rain the question falls towards them and has to be answered before it
 * lands; otherwise it stands above them.
 */
import { useEventListener } from '@vueuse/core'

const props = defineProps<{ item: PickItem, done: { move: ArcadeMove, right: boolean } | null, /** Milliseconds the question takes to land. */ fall?: number }>()
const emit = defineEmits<{ move: [number] }>()
const { t } = useI18n()

const long = computed(() => props.item.show.length > 14)
const lands = ref<ReturnType<typeof setTimeout>>()
// The page gives every question a component of its own, so the drop starts with it.
onMounted(() => {
  if (props.fall) lands.value = setTimeout(() => answer(-1), props.fall)
})
onBeforeUnmount(() => clearTimeout(lands.value))
function answer(i: number) {
  if (props.done) return
  clearTimeout(lands.value)
  emit('move', i)
}
useEventListener(window, 'keydown', (e) => {
  const i = Number(e.key) - 1
  if (i >= 0 && i < props.item.options.length && !e.repeat) answer(i)
})
const look = (i: number) => (!props.done ? '' : i === props.item.right ? 'tile-ok' : i === props.done.move ? 'tile-bad' : 'opacity-55')
</script>

<template>
  <div class="flex flex-1 flex-col gap-4">
    <div
      v-if="fall"
      class="relative min-h-60 flex-1 overflow-hidden rounded-2xl bg-blue-50 dark:bg-blue-500/10"
    >
      <p
        class="drop absolute inset-x-0 top-0 flex justify-center px-4"
        :style="{ '--fall': `${fall}ms`, 'animationPlayState': done ? 'paused' : 'running' }"
        data-testid="ask"
      >
        <span
          class="rounded-2xl border-2 bg-default px-5 py-2.5 text-center text-xl font-extrabold text-highlighted wrap-anywhere"
          :class="!done ? 'border-blue-300 dark:border-blue-500/50' : done.right ? 'border-correct' : 'border-error'"
        >{{ item.show }}</span>
      </p>
      <!-- Without motion the time left is a bar. -->
      <span
        class="drain absolute bottom-0 left-0 h-2 bg-blue-500"
        :style="{ '--fall': `${fall}ms`, 'animationPlayState': done ? 'paused' : 'running' }"
      />
    </div>
    <div
      v-else
      class="flex min-h-36 flex-1 flex-col items-center justify-center gap-1 text-center"
    >
      <p
        class="font-extrabold text-highlighted wrap-anywhere"
        :class="long ? 'text-2xl' : 'text-4xl'"
        data-testid="ask"
      >
        <GameLabel :label="item.show" />
      </p>
      <p
        v-if="item.sub"
        class="text-lg text-muted"
      >
        {{ item.sub }}
      </p>
    </div>
    <div
      class="grid gap-3"
      :class="fall || item.options.length === 2 ? 'grid-cols-2' : ''"
      role="group"
      :aria-label="t(`g.games.ask.${fall ? 'rain' : 'speed'}`)"
    >
      <button
        v-for="(o, i) in item.options"
        :key="i"
        type="button"
        class="tile flex min-h-14 flex-col items-center justify-center px-3 py-2 text-center text-lg leading-snug font-bold text-highlighted wrap-anywhere focus-visible:outline-2 focus-visible:outline-primary"
        :class="[look(i), item.options.length === 2 ? 'min-h-20! text-xl' : '']"
        :aria-disabled="!!done"
        :data-testid="`option-${i}`"
        @click="answer(i)"
      >
        {{ o.label }}<span
          v-if="o.sub"
          class="text-sm font-medium text-muted"
        >{{ o.sub }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.drop { bottom: 0; align-items: flex-start; animation: drop var(--fall) linear both; }
@keyframes drop { from { transform: translateY(0); } to { transform: translateY(calc(100% - 3.5rem)); } }
.drain { display: none; width: 100%; transform-origin: left; animation: drain var(--fall) linear both; }
@keyframes drain { to { transform: scaleX(0); } }
@media (prefers-reduced-motion: reduce) {
  .drop { animation: none; align-items: center; }
  .drain { display: block; }
}
</style>
