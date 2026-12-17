<script setup lang="ts">
/**
 * One question and its answer field, for tests, practice and result reviews, laid out like the
 * entrance-exam papers: a bold instruction, the question, its picture, then options as wide rows.
 * single → pick one row; multi → tick every right row; blanks → boxes inside the text with an
 * optional key set; number / expression → a field; two_part → one field per part; matching →
 * a row of letters for each item. After marking, `reveal` colours what was right.
 */
const props = defineProps<{
  question: PublicQuestion
  disabled?: boolean
  /** After marking: the right choice letter(s), and which parts were right. */
  reveal?: { key?: string | string[] | Record<string, string> | null, parts?: Record<string, boolean>, correct?: boolean } | null
  /** Hide the instruction line (contests show a timer there instead). */
  bare?: boolean
  /** Show the reading text above the question (the test runner shows it once per group instead). */
  withPassage?: boolean
}>()
const model = defineModel<Given | null>({ default: null })
const { t } = useI18n()

const single = computed(() => (typeof model.value === 'string' ? model.value : undefined))
const many = computed(() => (Array.isArray(model.value) ? model.value : []))
const text = computed({
  get: () => (typeof model.value === 'string' ? model.value : ''),
  set: (v: string) => { model.value = v }
})
const partsValue = computed(() => (model.value && typeof model.value === 'object' && !Array.isArray(model.value) ? model.value as Record<string, string> : {}))
function setPart(k: string, v: string | undefined) {
  model.value = { ...partsValue.value, [k]: v ?? '' }
}

function pick(letter: string) {
  if (props.disabled) return
  if (props.question.type === 'multi') {
    const set = new Set(many.value)
    if (set.has(letter)) set.delete(letter)
    else set.add(letter)
    model.value = LETTERS.filter(l => set.has(l))
  } else {
    model.value = letter
  }
}

const instruction = computed(() => t(`qv.ask.${props.question.type}`))
const isSvg = computed(() => props.question.figure?.trimStart().startsWith('<svg'))

const pictureOptions = computed(() => (props.question.options ?? []).some(o => hasTextImage(o)))
// Options in two columns when they are short, as on the paper.
const twoCols = computed(() => {
  if (props.question.cols) return props.question.cols === 2
  // Picture options sit side by side, even on phones.
  if (pictureOptions.value) return true
  const opts = props.question.options ?? []
  return opts.length >= 4 && opts.every(o => o.replace(/\$[^$]*\$/g, 'xxxx').length <= 26)
})

const rightLetters = computed<string[]>(() => {
  const k = props.reveal?.key
  if (!k) return []
  if (typeof k === 'string') return [k]
  return Array.isArray(k) ? k : []
})
type State = 'idle' | 'picked' | 'right' | 'wrong' | 'missed'
function stateOf(letter: string): State {
  const chosen = props.question.type === 'multi' ? many.value.includes(letter) : single.value === letter
  if (props.reveal && rightLetters.value.length) {
    const right = rightLetters.value.includes(letter)
    if (right && chosen) return 'right'
    if (right) return props.question.type === 'multi' ? 'missed' : 'right'
    if (chosen) return 'wrong'
    return 'idle'
  }
  return chosen ? 'picked' : 'idle'
}
const rowClass: Record<State, string> = {
  idle: 'border-accented bg-default shadow-[0_3px_0_0_var(--ui-border-accented)] enabled:hover:bg-elevated/50',
  picked: 'border-success bg-success/10 shadow-[0_3px_0_0_var(--ui-success)]',
  right: 'border-success bg-success/10 shadow-[0_3px_0_0_var(--ui-success)]',
  wrong: 'border-error bg-error/10 shadow-[0_3px_0_0_var(--ui-error)]',
  missed: 'border-success border-dashed bg-success/5'
}
const boxClass: Record<State, string> = {
  idle: 'border-accented bg-default',
  picked: 'border-success bg-success text-inverted',
  right: 'border-success bg-success text-inverted',
  wrong: 'border-error bg-error text-inverted',
  missed: 'border-success bg-default text-success'
}

// Blanks: the stem split around {{n}}, a box for each, and the on-screen key set.
const segments = computed(() => {
  if (props.question.type !== 'blanks') return []
  return props.question.stem.split(/(\{\{\d+\}\})/g).map((s) => {
    const m = s.match(/^\{\{(\d+)\}\}$/)
    return m ? { blank: m[1]! } : { text: s }
  })
})
const focused = ref<string | null>(null)
function press(key: string) {
  const name = focused.value ?? props.question.blanks?.[0]
  if (!name || props.disabled) return
  setPart(name, `${partsValue.value[name] ?? ''}${key}`)
}
function backspace() {
  const name = focused.value ?? props.question.blanks?.[0]
  if (!name || props.disabled) return
  setPart(name, (partsValue.value[name] ?? '').slice(0, -1))
}

const letterItems = computed(() => (props.question.right ?? []).map((_, i) => ({ value: LETTERS[i]!, label: LETTERS[i]! })))
const partColor = (k: string) => (props.reveal?.parts ? (props.reveal.parts[k] ? 'success' : 'error') : 'primary')
const matchKey = (i: number) => (props.reveal?.key && typeof props.reveal.key === 'object' && !Array.isArray(props.reveal.key) ? props.reveal.key[String(i + 1)] : undefined)
</script>

<template>
  <div class="space-y-4">
    <ExamPassageCard
      v-if="withPassage && question.passage"
      :title="question.passageTitle"
      :text="question.passage"
      foldable
    />
    <p
      v-if="!bare"
      class="font-semibold text-highlighted"
    >
      {{ instruction }}
    </p>

    <!-- Blanks: the boxes sit inside the sentence. -->
    <div
      v-if="question.type === 'blanks'"
      class="text-[1.05rem] leading-[2.6rem] text-default"
    >
      <template
        v-for="(seg, i) in segments"
        :key="i"
      >
        <MathText
          v-if="'text' in seg"
          :text="seg.text ?? ''"
          inline
        />
        <input
          v-else
          :value="partsValue[seg.blank] ?? ''"
          :disabled="disabled"
          :aria-label="t('qv.blank', { n: seg.blank })"
          autocomplete="off"
          :inputmode="question.keys?.length ? 'none' : 'text'"
          class="mx-1 inline-block h-10 w-24 rounded-lg border-2 bg-default px-2 text-center align-middle font-semibold text-highlighted outline-none transition focus:border-primary"
          :class="reveal?.parts ? (reveal.parts[seg.blank] ? 'border-success bg-success/10' : 'border-error bg-error/10') : 'border-accented'"
          :data-testid="`blank-${seg.blank}`"
          @focus="focused = seg.blank"
          @input="e => setPart(seg.blank, (e.target as HTMLInputElement).value)"
        >
      </template>
    </div>
    <MathText
      v-else
      :text="question.stem"
      class="text-[1.05rem] text-default"
    />

    <div
      v-if="question.audio"
      class="flex flex-col gap-2 rounded-xl border border-primary/25 bg-primary/5 p-3 sm:flex-row sm:items-center"
      data-testid="q-audio"
    >
      <span class="flex shrink-0 items-center gap-2 text-sm font-bold text-primary">
        <UIcon
          name="i-lucide-headphones"
          class="size-5"
        />
        {{ t('qv.listen') }}
      </span>
      <audio
        :src="question.audio"
        controls
        controlslist="nodownload noplaybackrate"
        preload="metadata"
        class="h-10 w-full min-w-0"
      />
    </div>

    <div
      v-if="question.figure"
      class="q-figure-wrap overflow-x-auto py-1"
    >
      <!-- Figures come from the question bank (drawn by our generators or uploaded by admins). -->
      <div
        v-if="isSvg"
        class="[&_svg]:h-auto [&_svg]:w-full"
        v-html="question.figure"
      />
      <img
        v-else
        :src="question.figure"
        alt=""
        class="max-h-80 rounded-lg"
      >
    </div>

    <div
      v-if="question.type === 'blanks' && question.keys?.length && !disabled"
      class="flex flex-wrap gap-2"
      data-testid="keys"
    >
      <UButton
        v-for="k in question.keys"
        :key="k"
        :label="k"
        color="neutral"
        variant="outline"
        size="lg"
        class="min-w-12 justify-center font-bold"
        @mousedown.prevent
        @click="press(k)"
      />
      <UButton
        icon="i-lucide-delete"
        color="neutral"
        variant="outline"
        size="lg"
        :aria-label="t('qv.backspace')"
        @mousedown.prevent
        @click="backspace"
      />
    </div>

    <!-- Single and multi: wide rows like the paper's answer boxes. -->
    <div
      v-if="question.type === 'single' || question.type === 'multi'"
      class="grid gap-3"
      :class="pictureOptions ? 'grid-cols-2' : twoCols ? 'sm:grid-cols-2' : ''"
      :role="question.type === 'multi' ? 'group' : 'radiogroup'"
      data-testid="options"
    >
      <button
        v-for="(o, i) in question.options"
        :key="i"
        type="button"
        :role="question.type === 'multi' ? 'checkbox' : 'radio'"
        :aria-checked="question.type === 'multi' ? many.includes(LETTERS[i]!) : single === LETTERS[i]"
        :disabled="disabled"
        class="flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-start text-[1.05rem] text-highlighted transition-[background-color,border-color,box-shadow,translate] duration-150 enabled:active:translate-y-[3px] enabled:active:shadow-none disabled:cursor-default"
        :class="rowClass[stateOf(LETTERS[i]!)]"
        :data-testid="`option-${LETTERS[i]}`"
        @click="pick(LETTERS[i]!)"
      >
        <span
          v-if="question.type === 'multi'"
          class="flex size-6 shrink-0 items-center justify-center rounded-md border-2"
          :class="boxClass[stateOf(LETTERS[i]!)]"
        >
          <UIcon
            v-if="stateOf(LETTERS[i]!) !== 'idle'"
            :name="stateOf(LETTERS[i]!) === 'wrong' ? 'i-lucide-x' : 'i-lucide-check'"
            class="size-4"
          />
        </span>
        <MathText
          :text="o"
          inline
          class="min-w-0 flex-1"
        />
        <UIcon
          v-if="question.type === 'single' && reveal && stateOf(LETTERS[i]!) === 'right'"
          name="i-lucide-circle-check"
          class="size-5 shrink-0 text-success"
        />
        <UIcon
          v-else-if="question.type === 'single' && reveal && stateOf(LETTERS[i]!) === 'wrong'"
          name="i-lucide-circle-x"
          class="size-5 shrink-0 text-error"
        />
      </button>
    </div>

    <UFormField
      v-else-if="question.type === 'number' || question.type === 'expression'"
      :hint="question.type === 'expression' ? t('q.exprHint') : t('q.numHint')"
    >
      <UInput
        v-model="text"
        size="xl"
        :disabled="disabled"
        :placeholder="t('q.placeholder')"
        :color="reveal ? (reveal.correct ? 'success' : 'error') : 'primary'"
        :highlight="!!reveal"
        inputmode="text"
        autocomplete="off"
        class="w-full sm:max-w-sm"
        data-testid="answer-input"
      />
    </UFormField>

    <div
      v-else-if="question.type === 'two_part'"
      class="space-y-4"
    >
      <UFormField
        v-for="part in question.parts"
        :key="part.key"
      >
        <template #label>
          <span class="flex items-start gap-2 font-normal text-default">
            <UBadge
              :label="`${part.key})`"
              variant="soft"
              class="mt-0.5 font-bold"
            />
            <MathText
              :text="part.label"
              inline
            />
          </span>
        </template>
        <UInput
          :model-value="partsValue[part.key] ?? ''"
          :disabled="disabled"
          :placeholder="t('q.placeholder')"
          :color="partColor(part.key)"
          :highlight="!!reveal?.parts"
          size="lg"
          autocomplete="off"
          class="mt-2 w-full sm:max-w-sm"
          :data-testid="`part-${part.key}`"
          @update:model-value="v => setPart(part.key, String(v ?? ''))"
        />
      </UFormField>
    </div>

    <div
      v-else-if="question.type === 'matching'"
      class="grid gap-4 lg:grid-cols-[1fr_16rem]"
    >
      <div class="space-y-3">
        <UCard
          v-for="(item, i) in question.left"
          :key="i"
          variant="subtle"
          :ui="{ body: 'p-3 sm:p-4 space-y-3' }"
        >
          <div class="flex items-start gap-2">
            <UBadge
              :label="String(i + 1)"
              class="font-bold"
            />
            <MathText
              :text="item"
              inline
            />
          </div>
          <URadioGroup
            :model-value="partsValue[String(i + 1)]"
            :items="letterItems"
            orientation="horizontal"
            variant="card"
            indicator="hidden"
            :disabled="disabled"
            :color="partColor(String(i + 1))"
            :ui="{ item: 'px-4 py-2 justify-center', label: 'font-bold' }"
            :data-testid="`match-${i + 1}`"
            @update:model-value="v => setPart(String(i + 1), v as string)"
          />
          <p
            v-if="reveal && matchKey(i)"
            class="text-sm text-muted"
          >
            {{ t('q.right') }}: <b>{{ matchKey(i) }}</b>
          </p>
        </UCard>
      </div>
      <UCard :ui="{ body: 'p-3 sm:p-4' }">
        <ul class="space-y-2">
          <li
            v-for="(r, i) in question.right"
            :key="i"
            class="flex items-center gap-2"
          >
            <UBadge
              :label="LETTERS[i]"
              variant="soft"
              color="neutral"
              class="font-bold"
            />
            <MathText
              :text="r"
              inline
            />
          </li>
        </ul>
      </UCard>
    </div>
  </div>
</template>
