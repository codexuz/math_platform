<script setup lang="ts">
/**
 * One question to answer and check: choices as big tiles, or a field for a number or an expression.
 * Checking happens on the server (/api/demo/check), which only then sends the answer and solution.
 */
export interface PublicQuestion { id: string, exam: string, type: 'single' | 'number' | 'expression', topic: string, stem: string, options: string[] | null }

const props = defineProps<{ question: PublicQuestion, compact?: boolean }>()
const emit = defineEmits<{ checked: [correct: boolean] }>()
const { t, locale } = useI18n()

const given = ref('')
const result = ref<{ correct: boolean, answer: string, solution: string } | null>(null)
const busy = ref(false)
const letters = ['A', 'B', 'C', 'D', 'E']

watch(() => props.question.id, () => { given.value = ''; result.value = null })

async function check() {
  if (!given.value.trim() || busy.value || result.value) return
  busy.value = true
  try {
    const r = await $fetch('/api/demo/check', { method: 'POST', body: { id: props.question.id, given: given.value, lang: locale.value } })
    result.value = r
    emit('checked', r.correct)
  } finally {
    busy.value = false
  }
}

function choose(letter: string) {
  if (result.value) return
  given.value = letter
}

function tileClass(letter: string) {
  const picked = given.value === letter
  if (!result.value) return picked ? 'border-dodger-500 bg-dodger-50 shadow-[0_4px_0_var(--color-dodger-500)]' : 'border-slate-200 bg-white hover:border-dodger-300 shadow-[0_4px_0_var(--color-slate-200)]'
  if (picked && result.value.correct) return 'border-correct bg-correct/10 shadow-[0_4px_0_var(--color-correct)]'
  if (picked) return 'border-wrong bg-wrong/10 shadow-[0_4px_0_var(--color-wrong)]'
  return 'border-slate-200 bg-white opacity-60'
}

defineExpose({ check, reset: () => { given.value = ''; result.value = null }, result })
</script>

<template>
  <div class="space-y-5">
    <div class="flex items-center gap-2">
      <span class="rounded-full bg-dodger-50 px-2.5 py-1 text-xs font-extrabold text-dodger-700">{{ question.topic }}</span>
    </div>
    <MathText
      :text="question.stem"
      class="text-lg font-semibold text-ink sm:text-xl"
    />

    <div
      v-if="question.type === 'single' && question.options"
      class="grid grid-cols-2 gap-3"
      role="radiogroup"
    >
      <button
        v-for="(o, i) in question.options"
        :key="i"
        type="button"
        role="radio"
        :aria-checked="given === letters[i]"
        class="flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left font-bold text-ink transition"
        :class="tileClass(letters[i]!)"
        :data-testid="`choice-${letters[i]}`"
        @click="choose(letters[i]!)"
      >
        <span class="grid size-7 shrink-0 place-items-center rounded-lg bg-slate-100 text-sm font-black text-slate-600">{{ letters[i] }}</span>
        <MathText
          :text="o"
          tag="span"
        />
      </button>
    </div>
    <form
      v-else
      class="flex gap-2"
      @submit.prevent="check"
    >
      <UInput
        v-model="given"
        :placeholder="t('try.placeholder')"
        size="xl"
        class="flex-1"
        :disabled="!!result"
        inputmode="text"
        autocomplete="off"
        :ui="{ base: 'font-semibold text-lg rounded-2xl' }"
        data-testid="answer-input"
      />
    </form>
    <p
      v-if="question.type === 'expression' && !result"
      class="-mt-2 text-xs text-slate-500"
    >
      {{ t('prac.exprHint') }}
    </p>

    <div
      v-if="result"
      class="rounded-2xl p-4"
      :class="result.correct ? 'bg-correct/10 ring-2 ring-correct/40' : 'bg-wrong/10 ring-2 ring-wrong/30'"
      data-testid="result"
      role="status"
    >
      <p
        class="flex items-center gap-2 text-lg font-extrabold"
        :class="result.correct ? 'text-[#178a42]' : 'text-[#c23332]'"
      >
        <UIcon
          :name="result.correct ? 'i-lucide-circle-check' : 'i-lucide-circle-x'"
          class="size-6"
        />
        {{ result.correct ? t('try.correct') : t('try.wrong') }}
      </p>
      <div class="mt-2 space-y-1 text-ink">
        <p class="flex flex-wrap items-center gap-2 font-bold">
          {{ t('try.answer') }}: <MathText
            :text="result.answer"
            tag="span"
          />
        </p>
        <MathText
          :text="result.solution"
          class="text-slate-700"
        />
      </div>
    </div>

    <slot
      name="actions"
      :given="given"
      :result="result"
      :check="check"
      :busy="busy"
    />
  </div>
</template>
