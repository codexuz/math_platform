<script setup lang="ts">
/** Words to tap into a sentence, or the steps of a sum to tap in their order; checked once all are placed. */
const props = defineProps<{ item: OrderItem, done: { move: ArcadeMove, right: boolean } | null }>()
const emit = defineEmits<{ move: [number[]] }>()
const { t } = useI18n()

const placed = ref<number[]>([])
function put(i: number) {
  if (props.done || placed.value.includes(i)) return
  placed.value.push(i)
  if (placed.value.length === props.item.tiles.length) emit('move', [...placed.value])
}
const back = (k: number) => { if (!props.done) placed.value.splice(k, 1) }
const chip = 'tile px-3.5 font-bold text-highlighted focus-visible:outline-2 focus-visible:outline-primary'
</script>

<template>
  <div
    class="flex flex-1 flex-col gap-4"
    :dir="item.rtl ? 'rtl' : undefined"
  >
    <p
      class="text-center font-extrabold text-highlighted wrap-anywhere"
      :class="item.stack ? 'py-3 text-3xl' : 'py-2 text-xl'"
      dir="auto"
      data-testid="ask"
    >
      {{ item.show }}
    </p>
    <div
      class="flex rounded-2xl border-2 border-dashed p-3"
      :class="[item.stack ? 'min-h-60 flex-col gap-2' : 'min-h-32 flex-wrap content-start gap-2', !done ? 'border-accented' : done.right ? 'border-correct bg-jade-soft' : 'game-wrong border-error']"
      data-testid="placed"
    >
      <button
        v-for="(i, k) in placed"
        :key="i"
        type="button"
        :class="[chip, item.stack ? 'flex min-h-12 items-center gap-3 text-start text-lg' : 'min-h-11 text-lg']"
        @click="back(k)"
      >
        <span
          v-if="item.stack"
          class="grid size-6 shrink-0 place-items-center rounded-full bg-violet-soft text-sm text-primary tabular"
        >{{ k + 1 }}</span>{{ item.tiles[i] }}
      </button>
    </div>
    <p
      v-if="done && !done.right"
      class="rounded-xl bg-jade-soft px-4 py-3 font-bold whitespace-pre-line text-highlighted"
      role="status"
      data-testid="fix"
    >
      {{ t('g.games.was', { text: (item.stack ? '\n' : '') + item.answer.join(item.join) }) }}
    </p>
    <div
      v-else
      class="flex gap-2"
      :class="item.stack ? 'flex-col' : 'flex-wrap justify-center'"
    >
      <button
        v-for="(tile, i) in item.tiles"
        :key="i"
        type="button"
        :disabled="placed.includes(i)"
        :class="[chip, item.stack ? 'min-h-12 text-start text-lg' : 'min-h-11 text-lg', placed.includes(i) ? 'invisible' : '']"
        :data-testid="`tile-${i}`"
        @click="put(i)"
      >
        {{ tile }}
      </button>
    </div>
  </div>
</template>
