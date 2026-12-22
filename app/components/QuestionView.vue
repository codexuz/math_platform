<script setup lang="ts">
/**
 * One question and its answer field, for tests, practice and result reviews, laid out like the
 * entrance-exam papers: a bold instruction, the question, its picture, then options as wide rows.
 * single → pick one row; multi → tick every right row; blanks → boxes inside the text with an
 * optional key set; number / expression → a field; two_part → one field per part; matching →
 * a row of letters for each item; order → a list to move up and down; essay → a large field that
 * counts words. After marking, `reveal` colours what was right.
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
const { t, locale } = useI18n()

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

/** The right-or-wrong pair looks and works like options, with its own two letters. */
const choices = computed(() => {
  const q = props.question
  if (q.type === 'true_false') {
    const names = TRUTH[(locale.value in TRUTH ? locale.value : 'uz') as Lang]
    return [{ letter: 'T', text: names.T }, { letter: 'F', text: names.F }]
  }
  return (q.options ?? []).map((text, i) => ({ letter: LETTERS[i]!, text }))
})

// Order: what the learner has so far, or the things as they were handed over.
const ordered = computed(() => {
  const all = LETTERS.slice(0, props.question.items?.length ?? 0)
  return many.value.length === all.length ? many.value : all
})
const thing = (letter: string) => props.question.items?.[LETTERS.indexOf(letter)] ?? ''
function shift(at: number, by: -1 | 1) {
  const to = at + by
  if (props.disabled || to < 0 || to >= ordered.value.length) return
  const next = [...ordered.value]
  next.splice(to, 0, ...next.splice(at, 1))
  model.value = next
}
const held = ref<number | null>(null)
function dropOn(at: number) {
  if (held.value === null || props.disabled) return
  const next = [...ordered.value]
  next.splice(at, 0, ...next.splice(held.value, 1))
  held.value = null
  model.value = next
}
const placed = (at: number) => (props.reveal && Array.isArray(props.reveal.key) ? props.reveal.key[at] === ordered.value[at] : null)

const words = computed(() => wordCount(text.value))
const asked = computed(() => {
  const w = props.question.words
  if (!w?.min && !w?.max) return t('qv.words', { n: words.value })
  return t(w.min && w.max ? 'qv.wordsRange' : w.min ? 'qv.wordsMin' : 'qv.wordsMax', { n: words.value, min: w.min ?? 0, max: w.max ?? 0 })
})

const instruction = computed(() => t(`qv.ask.${props.question.type}`))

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
  idle: 'border-accented bg-default enabled:hover:border-primary/50 enabled:hover:bg-primary/5',
  picked: 'border-primary bg-primary/8 ring-1 ring-primary',
  right: 'border-success bg-success/10 ring-1 ring-success',
  wrong: 'border-error bg-error/10 ring-1 ring-error',
  missed: 'border-success border-dashed bg-success/5'
}
const boxClass: Record<State, string> = {
  idle: 'border-accented bg-default',
  picked: 'border-primary bg-primary text-white',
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

    <QuestionFigure
      v-if="question.figure"
      :figure="question.figure"
    />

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
      v-if="question.type === 'single' || question.type === 'multi' || question.type === 'true_false'"
      class="grid gap-3"
      :class="question.type === 'true_false' ? 'grid-cols-2' : pictureOptions ? 'grid-cols-2' : twoCols ? 'sm:grid-cols-2' : ''"
      :role="question.type === 'multi' ? 'group' : 'radiogroup'"
      data-testid="options"
    >
      <button
        v-for="{ letter, text: label } in choices"
        :key="letter"
        type="button"
        :role="question.type === 'multi' ? 'checkbox' : 'radio'"
        :aria-checked="question.type === 'multi' ? many.includes(letter) : single === letter"
        :disabled="disabled"
        class="flex min-h-16 w-full items-center gap-3 rounded-xl border-2 border-b-4 px-4 py-3.5 text-start text-[1.05rem] text-highlighted transition-[background-color,border-color,box-shadow,translate] duration-150 enabled:active:translate-y-0.5 enabled:active:border-b-2 disabled:cursor-default"
        :class="rowClass[stateOf(letter)]"
        :data-testid="`option-${letter}`"
        @click="pick(letter)"
      >
        <span
          v-if="question.type === 'multi'"
          class="flex size-6 shrink-0 items-center justify-center rounded-md border-2"
          :class="boxClass[stateOf(letter)]"
        >
          <UIcon
            v-if="stateOf(letter) !== 'idle'"
            :name="stateOf(letter) === 'wrong' ? 'i-lucide-x' : 'i-lucide-check'"
            class="size-4"
          />
        </span>
        <MathText
          :text="label"
          inline
          class="min-w-0 flex-1"
        />
        <UIcon
          v-if="question.type !== 'multi' && reveal && stateOf(letter) === 'right'"
          name="i-lucide-circle-check"
          class="size-5 shrink-0 text-success"
        />
        <UIcon
          v-else-if="question.type !== 'multi' && reveal && stateOf(letter) === 'wrong'"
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
      >
        <template
          v-if="question.unit"
          #trailing
        >
          <span class="font-semibold text-muted">{{ question.unit }}</span>
        </template>
      </UInput>
    </UFormField>

    <UInput
      v-else-if="question.type === 'text'"
      v-model="text"
      size="xl"
      :disabled="disabled"
      :placeholder="t('q.placeholder')"
      :aria-label="t('q.placeholder')"
      :color="reveal ? (reveal.correct ? 'success' : 'error') : 'primary'"
      :highlight="!!reveal"
      :maxlength="200"
      autocomplete="off"
      autocapitalize="off"
      spellcheck="false"
      class="w-full sm:max-w-md"
      data-testid="answer-input"
    />

    <ol
      v-else-if="question.type === 'order'"
      class="space-y-2.5"
      data-testid="order"
    >
      <li
        v-for="(l, i) in ordered"
        :key="l"
        class="flex min-h-14 items-center gap-3 rounded-xl border-2 border-b-4 bg-default py-1.5 ps-3 pe-1.5"
        :class="placed(i) === true ? 'border-success bg-success/10' : placed(i) === false ? 'border-error bg-error/10' : held === i ? 'border-primary bg-primary/8' : 'border-accented'"
        :draggable="!disabled"
        :data-testid="`order-${l}`"
        @dragstart="held = i"
        @dragend="held = null"
        @dragover.prevent
        @drop.prevent="dropOn(i)"
      >
        <span class="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 font-bold text-primary tabular">{{ i + 1 }}</span>
        <MathText
          :text="thing(l)"
          inline
          class="min-w-0 flex-1 text-[1.05rem] text-highlighted"
        />
        <span
          v-if="!disabled"
          class="flex shrink-0"
        >
          <UButton
            icon="i-lucide-chevron-up"
            color="neutral"
            variant="ghost"
            size="lg"
            :disabled="i === 0"
            :aria-label="t('qv.up', { n: i + 1 })"
            @click="shift(i, -1)"
          />
          <UButton
            icon="i-lucide-chevron-down"
            color="neutral"
            variant="ghost"
            size="lg"
            :disabled="i === ordered.length - 1"
            :aria-label="t('qv.down', { n: i + 1 })"
            @click="shift(i, 1)"
          />
        </span>
      </li>
      <li
        v-if="!disabled && !many.length"
        class="pt-1"
      >
        <UButton
          :label="t('qv.asIs')"
          color="neutral"
          variant="soft"
          icon="i-lucide-check"
          data-testid="order-keep"
          @click="model = [...ordered]"
        />
      </li>
    </ol>

    <div
      v-else-if="question.type === 'essay'"
      class="space-y-2"
    >
      <UTextarea
        v-model="text"
        :disabled="disabled"
        :placeholder="t('qv.writeHere')"
        :aria-label="t('qv.writeHere')"
        :rows="8"
        :maxrows="24"
        autoresize
        size="xl"
        :maxlength="ESSAY_CHARS"
        class="w-full"
        data-testid="answer-essay"
      />
      <p
        class="text-sm tabular"
        :class="shortBy(question, text) ? 'text-muted' : 'text-success'"
        aria-live="polite"
      >
        {{ asked }}
      </p>
    </div>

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
