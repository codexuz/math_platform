<script setup lang="ts">
/** A table: each row is a card, each column a group. Mark the group of every card, then check. */
const props = defineProps<{ round: SortRound, done: { right: boolean } | null }>()
const emit = defineEmits<{ move: [Move] }>()
const { t } = useI18n()
const sfx = useSfx()
const groups = ref<(number | null)[]>(props.round.cards.map(() => null))
const ready = computed(() => groups.value.every(g => g !== null))
const names = computed(() => props.round.bins.map(b => (b.startsWith('=') ? b.slice(1) : t(`g.bins.${b}`))))
// Three groups are narrower, so that the word keeps room to stand on one line.
const columns = computed(() => `minmax(6rem,1fr) repeat(${names.value.length}, minmax(3.5rem, ${names.value.length > 2 ? '4.75rem' : '6.5rem'}))`)
function put(card: number, bin: number) {
  if (props.done) return
  sfx.play('tick')
  groups.value[card] = bin
}
const look = (card: number, bin: number) => {
  const mine = groups.value[card] === bin
  if (props.done) return props.round.cards[card]!.bin === bin ? 'border-correct bg-correct text-white' : mine ? 'border-error bg-error text-white' : 'border-default text-transparent'
  return mine ? 'border-primary bg-primary text-inverted' : 'border-accented text-transparent group-hover:border-primary/60'
}
</script>

<template>
  <div class="flex flex-1 flex-col justify-between gap-5">
    <div class="overflow-hidden rounded-2xl border border-default">
      <div
        class="grid items-end gap-1 bg-elevated/70 px-3 py-2.5 font-bold text-highlighted"
        :class="names.length > 2 ? 'text-xs sm:text-sm' : 'text-sm'"
        :style="{ gridTemplateColumns: columns }"
        aria-hidden="true"
      >
        <span />
        <span
          v-for="n in names"
          :key="n"
          class="text-center leading-tight wrap-anywhere"
        ><GameLabel :label="n" /></span>
      </div>
      <div
        v-for="(c, i) in round.cards"
        :key="i"
        class="grid items-center gap-1 border-t border-default px-3"
        :class="done && groups[i] !== c.bin ? 'bg-error/5' : ''"
        :style="{ gridTemplateColumns: columns }"
        role="radiogroup"
        :aria-label="c.label"
        :data-testid="`row-${i}`"
      >
        <span class="min-w-0 py-1.5 text-lg font-semibold leading-tight text-highlighted">
          <GameLabel :label="c.label" />
          <span
            v-if="c.sub"
            class="block text-sm font-normal text-muted"
          >{{ c.sub }}</span>
        </span>
        <button
          v-for="(n, k) in names"
          :key="k"
          type="button"
          role="radio"
          class="group grid h-13 place-items-center rounded-lg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
          :aria-checked="groups[i] === k"
          :aria-label="n"
          :disabled="!!done"
          :data-testid="`put-${i}-${k}`"
          @click="put(i, k)"
        >
          <span
            class="grid size-7 place-items-center rounded-full border-2 transition-colors"
            :class="look(i, k)"
          ><UIcon
            :name="done && c.bin !== k ? 'i-lucide-x' : 'i-lucide-check'"
            class="size-4.5"
          /></span>
        </button>
      </div>
    </div>
    <GameCheck
      v-if="!done"
      :ready="ready"
      @check="emit('move', groups.map(g => g ?? -1))"
    />
  </div>
</template>
