<script setup lang="ts">
/** Match each card on the left with its one on the right. A wrong pair shakes off; the first try is what counts. */
const props = defineProps<{ round: PairsRound, done: { right: boolean } | null }>()
const emit = defineEmits<{ move: [Move] }>()
const { speak } = useSpeech()
const sfx = useSfx()
type Side = 'l' | 'r'
const tries: [number, number][] = []
const picked = ref<{ side: Side, i: number } | null>(null)
const matched = ref<number[]>([])
const miss = ref<[number, number] | null>(null)
let timer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(timer))

const ofPair = (side: Side, i: number) => (side === 'l' ? i : props.round.right[i]!.of)
function tap(side: Side, i: number) {
  if (props.done || miss.value) return
  if (side === 'r') speak(props.round.right[i]!.say)
  if (!picked.value || picked.value.side === side) {
    sfx.play('tick')
    picked.value = { side, i }
    return
  }
  const l = side === 'l' ? i : picked.value.i
  const r = side === 'r' ? i : picked.value.i
  tries.push([l, r])
  picked.value = null
  if (props.round.right[r]!.of !== l) {
    sfx.play('wrong')
    miss.value = [l, r]
    timer = setTimeout(() => { miss.value = null }, 600)
    return
  }
  matched.value.push(l)
  if (matched.value.length === props.round.left.length) emit('move', [...tries])
  else sfx.play('tick')
}
function look(side: Side, i: number) {
  if (matched.value.includes(ofPair(side, i))) return 'tile-ok opacity-60'
  if (miss.value?.[side === 'l' ? 0 : 1] === i) return 'tile-bad animate-shake'
  return picked.value?.side === side && picked.value.i === i ? 'tile-on' : ''
}
</script>

<template>
  <div class="flex flex-1 flex-col justify-start gap-2.5">
    <div
      v-for="(f, i) in round.left"
      :key="i"
      class="grid grid-cols-2 gap-2.5"
    >
      <button
        v-for="side in (['l', 'r'] as const)"
        :key="side"
        type="button"
        class="tile grid min-h-16 place-items-center px-2 py-1.5 focus-visible:outline-2 focus-visible:outline-primary"
        :class="look(side, i)"
        :disabled="matched.includes(ofPair(side, i))"
        :aria-pressed="picked?.side === side && picked.i === i"
        :data-testid="`${side}-${ofPair(side, i)}`"
        @click="tap(side, i)"
      >
        <GameCard
          :face="side === 'l' ? f : round.right[i]!"
          size="sm"
        />
      </button>
    </div>
  </div>
</template>
