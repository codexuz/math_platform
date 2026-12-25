<script setup lang="ts">
/** Choose the right answer, mark every right one, or say whether a statement is true. Keys 1–6 choose, Enter checks. */
import { inTwos, longish } from '#shared/look'

const props = defineProps<{ round: ChooseRound | TrueFalseRound | SelectRound, done: { right: boolean } | null }>()
const emit = defineEmits<{ move: [Move] }>()
const { t } = useI18n()
const sfx = useSfx()
const picked = ref<number[]>([])
const many = computed(() => props.round.game === 'select')
const twos = computed(() => props.round.game === 'truefalse' || inTwos(props.round))
const options = computed<Face[]>(() => (props.round.game === 'truefalse' ? [{ label: t('g.play.true') }, { label: t('g.play.false') }] : props.round.options))
const right = computed(() => (props.round.game === 'select' ? props.round.right : [props.round.game === 'truefalse' ? (props.round.right ? 0 : 1) : props.round.right]))

function tap(i: number) {
  if (props.done || i >= options.value.length) return
  sfx.play('tick')
  picked.value = many.value ? (picked.value.includes(i) ? picked.value.filter(x => x !== i) : [...picked.value, i]) : [i]
}
function check() {
  if (props.done || !picked.value.length) return
  const [first] = picked.value
  emit('move', many.value ? [...picked.value] : props.round.game === 'truefalse' ? 1 - first! : first!)
}
function key(e: KeyboardEvent) {
  if (props.done || e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('[role=dialog]')) return
  if (/^[1-9]$/.test(e.key)) return tap(Number(e.key) - 1)
  if (e.key === 'Enter' && picked.value.length) {
    e.preventDefault()
    check()
  }
}
onMounted(() => window.addEventListener('keydown', key))
onBeforeUnmount(() => window.removeEventListener('keydown', key))

const look = (i: number) => (!props.done
  ? (picked.value.includes(i) ? 'tile-on' : '')
  : right.value.includes(i) ? 'tile-ok' : picked.value.includes(i) ? 'tile-bad' : 'opacity-55')
</script>

<template>
  <div class="flex flex-1 flex-col justify-between gap-5">
    <div
      :role="many ? 'group' : 'radiogroup'"
      class="grid gap-2.5"
      :class="twos ? (longish(round) ? 'min-[360px]:grid-cols-2' : 'grid-cols-2') : ''"
    >
      <button
        v-for="(o, i) in options"
        :key="i"
        type="button"
        class="tile flex items-center gap-3 px-3.5 py-2.5 text-start focus-visible:outline-2 focus-visible:outline-primary"
        :class="[look(i), twos ? 'min-h-16' : 'min-h-14']"
        :role="many ? 'checkbox' : 'radio'"
        :aria-checked="picked.includes(i)"
        :disabled="!!done"
        :data-testid="`option-${i}`"
        @click="tap(i)"
      >
        <span
          class="grid size-7 shrink-0 place-items-center border-2 text-sm font-bold"
          :class="[many ? 'rounded-md' : 'rounded-lg',
                   done && right.includes(i) ? 'border-correct bg-correct text-white'
                   : done && picked.includes(i) ? 'border-error bg-error text-white'
                     : picked.includes(i) ? 'border-primary bg-primary text-inverted' : 'border-accented text-muted']"
          aria-hidden="true"
        >
          <UIcon
            v-if="done ? right.includes(i) || picked.includes(i) : many && picked.includes(i)"
            :name="done && !right.includes(i) ? 'i-lucide-x' : 'i-lucide-check'"
            class="size-4.5"
          />
          <template v-else-if="!many">{{ 'ABCDEF'[i] }}</template>
        </span>
        <span
          class="min-w-0 flex-1 font-semibold text-highlighted"
          :class="twos && round.game !== 'truefalse' ? 'text-xl' : 'text-lg leading-snug'"
        >
          <GameLabel :label="o.label" />
          <span
            v-if="o.sub"
            class="ms-2 text-base font-normal text-muted"
          >{{ o.sub }}</span>
        </span>
      </button>
    </div>
    <GameCheck
      v-if="!done"
      :ready="picked.length > 0"
      @check="check"
    />
  </div>
</template>
