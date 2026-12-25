<script setup lang="ts">
/** Type the answer. Letters an ordinary keyboard hides are offered under it; a sentence is marked word by word. */
import { extraLetters, markWords } from '#shared/look'

const props = defineProps<{ round: WriteRound, done: { right: boolean } | null }>()
const emit = defineEmits<{ move: [Move] }>()
const { t } = useI18n()
const field = useTemplateRef<HTMLInputElement>('field')
const text = ref('')
const letters = computed(() => (props.round.number ? [] : extraLetters(props.round.lang)))
const marks = computed(() => (props.done && !props.done.right && props.round.answers[0]!.includes(' ') ? markWords(text.value, props.round.answers[0]!) : []))
// On a phone the keyboard would cover the question before it is read.
onMounted(() => { if (matchMedia('(pointer: fine)').matches) field.value?.focus({ preventScroll: true }) })

async function add(letter: string) {
  const el = field.value!
  const at = el.selectionStart ?? text.value.length
  text.value = text.value.slice(0, at) + letter + text.value.slice(el.selectionEnd ?? at)
  await nextTick()
  el.focus()
  el.setSelectionRange(at + letter.length, at + letter.length)
}
function check() {
  if (!props.done && text.value.trim()) emit('move', text.value.trim())
}
</script>

<template>
  <form
    class="flex flex-1 flex-col justify-between gap-5"
    @submit.prevent="check"
  >
    <div class="space-y-3">
      <input
        ref="field"
        v-model="text"
        type="text"
        class="tile h-16 w-full px-4 text-center font-bold text-highlighted outline-none placeholder:font-normal placeholder:text-dimmed focus:border-primary!"
        :class="[round.number ? 'text-3xl tabular' : 'text-xl', done ? (done.right ? 'tile-ok' : 'tile-bad') : '']"
        :inputmode="round.number ? 'numeric' : 'text'"
        :lang="round.lang"
        :maxlength="round.number ? 12 : 200"
        :readonly="!!done"
        :placeholder="t(round.number ? 'g.play.number' : 'g.play.write')"
        :aria-label="t(round.number ? 'g.play.number' : 'g.play.write')"
        autocomplete="off"
        autocapitalize="off"
        autocorrect="off"
        spellcheck="false"
        enterkeyhint="done"
        data-testid="write"
      >
      <div
        v-if="letters.length && !done"
        class="flex flex-wrap justify-center gap-1.5"
      >
        <button
          v-for="l in letters"
          :key="l"
          type="button"
          class="tile grid size-11 place-items-center text-lg font-semibold text-highlighted focus-visible:outline-2 focus-visible:outline-primary"
          @click="add(l)"
        >
          {{ l }}
        </button>
      </div>
      <p
        v-if="marks.length"
        class="flex flex-wrap justify-center gap-x-2 gap-y-1 text-lg font-semibold"
        data-testid="marks"
      >
        <span
          v-for="(w, i) in marks"
          :key="i"
          :class="w.right ? 'text-success' : 'text-error line-through'"
        >{{ w.text }}</span>
      </p>
    </div>
    <GameCheck
      v-if="!done"
      :ready="!!text.trim()"
      @check="check"
    />
  </form>
</template>
