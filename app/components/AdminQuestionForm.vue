<script setup lang="ts">
/** Writing or changing a question of a lesson, with a live preview. The window around it draws the buttons and calls `save`. */
const props = defineProps<{ question: LoadedQuestion | null, /** The language a course teaches, when it is one of the three. */ lang?: Lang, /** Kinds that cannot be asked here. */ without?: QuestionType[], /** Saves the question; false when it could not. */ keep: (q: QuestionInput) => Promise<boolean> }>()
const id = props.question?.id ?? null
const { ok, fail } = useAdminToast()

type PartKey = { kind: 'number' | 'expression', value: string }
const blank = (): QuestionText => ({ stem: '', options: ['', '', '', ''], parts: [{ key: 'a', label: '' }, { key: 'b', label: '' }], left: ['', '', ''], right: ['', '', '', ''], items: ['', '', ''], unit: '', solution: '' })
const meta = reactive({ type: 'single' as QuestionType, difficulty: 2, points: 1 })
const content = reactive<Record<Lang, QuestionText>>({ uz: blank(), ru: blank(), en: blank() })
const ans = reactive({ choices: [] as string[], truth: 'T', text: '', typos: 0, exact: false, blanks: {} as Record<string, string>, min: null as number | null, max: null as number | null, rubric: '', choice: 'A', number: '', tolerance: 0, expression: '', parts: { a: { kind: 'number', value: '' }, b: { kind: 'number', value: '' } } as Record<string, PartKey>, match: {} as Record<string, string> })
const answers = ref(0)
// Open student reports, from the flag in the answer feedback banner.
const reports = ref<LoadedQuestion['reports']>([])
const resolving = ref(false)
async function closeReports(outcome: 'fixed' | 'dismissed') {
  resolving.value = true
  try {
    await $fetch(`/api/admin/questions/${id}/close-reports`, { method: 'POST', body: { outcome } })
    reports.value = []
  } catch (e) {
    fail(e)
  } finally {
    resolving.value = false
  }
}

/** Several right answers are written with a semicolon between them. */
const answersOf = (v: string) => v.split(';').map(x => x.trim()).filter(Boolean)
const joined = (k: { value: string, alts?: string[] }) => [k.value, ...(k.alts ?? [])].join('; ')
const textKey = (v: string, o: { typos?: number, exact?: boolean } = {}): AnswerKey => {
  const [value = '', ...alts] = answersOf(v)
  return { kind: 'text', value, ...(alts.length ? { alts } : {}), ...(o.typos ? { typos: o.typos } : {}), ...(o.exact ? { exact: true } : {}) }
}

if (props.question) {
  // A copy: the form edits its texts in place.
  const q = JSON.parse(JSON.stringify(props.question)) as LoadedQuestion
  reports.value = q.reports ?? []
  Object.assign(meta, { type: q.type, difficulty: q.difficulty, points: q.points })
  for (const l of LANGS) {
    const c = q.content[l]
    if (c) content[l] = { ...blank(), ...c, unit: c.unit ?? '', solution: c.solution ?? '' }
  }
  // Other languages share the Uzbek structure.
  for (const l of ['ru', 'en'] as const) {
    if (!q.content[l]) content[l] = { ...blank(), options: content.uz.options!.map(() => ''), parts: content.uz.parts!.map(p => ({ key: p.key, label: '' })), left: content.uz.left!.map(() => ''), right: content.uz.right!.map(() => ''), items: content.uz.items!.map(() => '') }
  }
  const a = q.answer
  if (a.kind === 'choice' && q.type === 'true_false') ans.truth = a.value
  else if (a.kind === 'choice') ans.choice = a.value
  if (a.kind === 'text') Object.assign(ans, { text: joined(a), typos: a.typos ?? 0, exact: !!a.exact })
  if (a.kind === 'essay') Object.assign(ans, { min: a.min ?? null, max: a.max ?? null, rubric: a.rubric ?? '' })
  if (a.kind === 'parts' && q.type === 'blanks') ans.blanks = Object.fromEntries(Object.entries(a.value).map(([k, v]) => [k, v.kind === 'text' ? joined(v) : 'value' in v ? String(v.value) : '']))
  if (a.kind === 'choices') ans.choices = [...a.value]
  if (a.kind === 'number') { ans.number = a.value; ans.tolerance = a.tolerance ?? 0 }
  if (a.kind === 'expression') ans.expression = a.value
  if (a.kind === 'parts') {
    if (q.type === 'matching') ans.match = Object.fromEntries(Object.entries(a.value).map(([k, v]) => [k, v.kind === 'choice' ? v.value : '']))
    else ans.parts = Object.fromEntries(Object.entries(a.value).map(([k, v]) => [k, { kind: v.kind === 'expression' ? 'expression' : 'number', value: 'value' in v ? String(v.value) : '' }]))
  }
  answers.value = q.answers
}

// Structure changes apply to every language at once.
function addOption() { for (const l of LANGS) content[l].options!.push('') }
function removeOption(i: number) {
  for (const l of LANGS) content[l].options!.splice(i, 1)
  if (LETTERS.indexOf(ans.choice) >= content.uz.options!.length) ans.choice = 'A'
}
function addPart() {
  const key = 'abcdef'[content.uz.parts!.length]!
  for (const l of LANGS) content[l].parts!.push({ key, label: '' })
  ans.parts[key] = { kind: 'number', value: '' }
}
function removePart(i: number) {
  const key = content.uz.parts![i]!.key
  for (const l of LANGS) content[l].parts!.splice(i, 1)
  ans.parts = Object.fromEntries(Object.entries(ans.parts).filter(([k]) => k !== key))
}
function addItem() { for (const l of LANGS) content[l].items!.push('') }
function removeItem(i: number) { for (const l of LANGS) content[l].items!.splice(i, 1) }
/** The next blank goes at the end of the text; it can be moved from there. */
function addBlank() {
  const n = Math.max(0, ...blanksOf(content[shown.value].stem).map(Number)) + 1
  content[shown.value].stem = `${content[shown.value].stem.trimEnd()} {{${n}}}`.trimStart()
}
function addLeft() { for (const l of LANGS) content[l].left!.push('') }
function removeLeft(i: number) {
  for (const l of LANGS) content[l].left!.splice(i, 1)
  const next: Record<string, string> = {}
  content.uz.left!.forEach((_, j) => { next[String(j + 1)] = ans.match[String(j >= i ? j + 2 : j + 1)] ?? '' })
  ans.match = next
}
function addRight() { for (const l of LANGS) content[l].right!.push('') }
function removeRight(i: number) { for (const l of LANGS) content[l].right!.splice(i, 1) }

/** The question as the API stores it: only the fields its type uses, languages without text dropped. */
function cleanText(t: QuestionText): QuestionText {
  // Pictures, reading texts and layout of older questions are kept as they are.
  const { figure, passage, passageTitle, audio, keys, cols } = t
  const out: QuestionText = JSON.parse(JSON.stringify({ figure: figure || undefined, passage, passageTitle, audio: audio || undefined, keys, cols, stem: t.stem.trim() }))
  if (meta.type === 'single' || meta.type === 'multi') out.options = t.options!.map(o => o.trim())
  if (meta.type === 'two_part') out.parts = t.parts!.map(p => ({ key: p.key, label: p.label.trim() }))
  if (meta.type === 'matching') { out.left = t.left!.map(x => x.trim()); out.right = t.right!.map(x => x.trim()) }
  if (meta.type === 'order') out.items = t.items!.map(x => x.trim())
  if (meta.type === 'number' && t.unit?.trim()) out.unit = t.unit.trim()
  if (t.solution?.trim()) out.solution = t.solution.trim()
  return out
}
const cleanContent = computed<QuestionContent>(() => {
  const c: QuestionContent = { uz: cleanText(content.uz) }
  for (const l of ['ru', 'en'] as const) if (content[l].stem.trim()) c[l] = cleanText(content[l])
  return c
})
const answer = computed<AnswerKey>(() => {
  switch (meta.type) {
    case 'single': return { kind: 'choice', value: ans.choice }
    case 'multi': return { kind: 'choices', value: [...ans.choices].sort() }
    case 'true_false': return { kind: 'choice', value: ans.truth }
    case 'text': return textKey(ans.text, { typos: ans.typos, exact: ans.exact })
    case 'order': return { kind: 'order', value: LETTERS.slice(0, content.uz.items!.length) }
    case 'essay': return { kind: 'essay', ...(ans.min ? { min: ans.min } : {}), ...(ans.max ? { max: ans.max } : {}), ...(ans.rubric.trim() ? { rubric: ans.rubric.trim() } : {}) }
    // A blank filled with one number is marked as a number, so 0,5 and 1/2 are the same.
    case 'blanks': return { kind: 'parts', value: Object.fromEntries(blanksOf(content.uz.stem).map((k) => {
      const v = ans.blanks[k] ?? ''
      return [k, !v.includes(';') && parseNumber(v) !== null ? { kind: 'number', value: v.trim() } : textKey(v)]
    })) as Record<string, AnswerKey> }
    case 'number': return ans.tolerance ? { kind: 'number', value: ans.number.trim(), tolerance: ans.tolerance } : { kind: 'number', value: ans.number.trim() }
    case 'expression': return { kind: 'expression', value: ans.expression.trim() }
    case 'two_part': return { kind: 'parts', value: Object.fromEntries(content.uz.parts!.map(p => [p.key, { kind: ans.parts[p.key]?.kind ?? 'number', value: (ans.parts[p.key]?.value ?? '').trim() }])) as Record<string, AnswerKey> }
    case 'matching': return { kind: 'parts', value: Object.fromEntries(content.uz.left!.map((_, i) => [String(i + 1), { kind: 'choice', value: ans.match[String(i + 1)] ?? '' }])) as Record<string, AnswerKey> }
  }
  return { kind: 'choice', value: 'A' }
})
const problem = computed(() => questionProblem(meta.type, cleanContent.value, answer.value))

// Preview, with a try-it box that marks with the real checker.
const shown = ref<Lang>('uz')
const blanks = computed(() => blanksOf(content.uz.stem))
const langTabs = LANGS.map(l => ({ label: l.toUpperCase(), value: l }))
const preview = computed(() => toPublic({ id: id ?? 0, type: meta.type, content: { ...cleanContent.value, [shown.value]: cleanText(content[shown.value]) } }, shown.value))
const tryGiven = ref<Given | null>(null)
watch(() => meta.type, () => { tryGiven.value = null })
const tryResult = computed(() => (isBlank(tryGiven.value) || problem.value ? null : markAnswer(answer.value, tryGiven.value)))
const showKey = ref(false)

const typeItems = Object.entries(TYPE_LABELS).filter(([value]) => !props.without?.includes(value as QuestionType)).flatMap(([value, label]) => [
  { label, value, icon: TYPE_ICONS[value as QuestionType] },
  ...(value === 'true_false' ? [{ label: 'True, false or not given', value: 'tfng', icon: 'i-lucide-circle-help' }] : [])
])
/** "True, false or not given" is a single choice with three set options. */
const TFNG: Record<Lang, string[]> = { uz: ['To‘g‘ri', 'Noto‘g‘ri', 'Matnda aytilmagan'], ru: ['Верно', 'Неверно', 'Не сказано'], en: ['True', 'False', 'Not given'] }
const isTfng = computed(() => meta.type === 'single' && LANGS.some(l => TFNG[l].join() === content.uz.options!.join()))
const typeChoice = computed({
  get: () => (isTfng.value ? 'tfng' : meta.type),
  set: (v: string) => {
    const was = isTfng.value
    meta.type = v === 'tfng' ? 'single' : v as QuestionType
    // Learners who read a text in the language taught answer in it too.
    if (v === 'tfng') for (const l of LANGS) content[l].options = [...TFNG[props.lang && l === 'uz' ? props.lang : l]]
    else if (was) for (const l of LANGS) content[l].options = ['', '', '', '']
    if (was !== isTfng.value) ans.choice = 'A'
  }
})
const letters = computed(() => LETTERS.slice(0, content.uz.options!.length).map(l => ({ label: l, value: l })))
const rightLetters = computed(() => LETTERS.slice(0, content.uz.right!.length).map(l => ({ label: l, value: l })))
const kindItems = [{ label: 'Number', value: 'number' }, { label: 'Expression', value: 'expression' }]

// AI help: translate the Uzbek text, or write a solution in the language on screen.
const aiBusy = ref<'translate' | 'solution' | null>(null)
async function aiTranslate() {
  aiBusy.value = 'translate'
  try {
    const r = await $fetch<{ translations: Record<'ru' | 'en', QuestionText>, warnings: string[] }>('/api/admin/ai/question', { method: 'POST', body: { action: 'translate', type: meta.type, content: { uz: cleanText(content.uz) }, answer: answer.value, langs: ['ru', 'en'] } })
    for (const l of ['ru', 'en'] as const) {
      const tr = r.translations[l]
      if (!tr) continue
      content[l] = { ...content[l], ...tr, solution: tr.solution ?? '' }
    }
    ok(r.warnings.length ? `Translated. ${r.warnings.join(' ')}` : 'Translated into Russian and English. Check before saving.')
    shown.value = 'ru'
  } catch (e) {
    fail(e)
  } finally {
    aiBusy.value = null
  }
}
async function aiSolution() {
  aiBusy.value = 'solution'
  try {
    const r = await $fetch<{ solution: string }>('/api/admin/ai/question', { method: 'POST', body: { action: 'solution', type: meta.type, content: cleanContent.value, answer: answer.value, langs: [shown.value] } })
    content[shown.value].solution = r.solution
    ok('Solution written. Check it before saving.')
  } catch (e) {
    fail(e)
  } finally {
    aiBusy.value = null
  }
}
const aiItems = computed(() => [[
  { label: 'Translate into Russian and English', icon: 'i-lucide-languages', onSelect: aiTranslate, disabled: !content.uz.stem.trim() },
  { label: `Write the solution (${shown.value.toUpperCase()})`, icon: 'i-lucide-lightbulb', onSelect: aiSolution, disabled: !content.uz.stem.trim() || !!problem.value }
]])

// The picture and the recording belong to the question, not to one language: they live in the Uzbek text.
const pickerKind = ref<'image' | 'audio' | null>(null)
const figureIsSvg = computed(() => !!content.uz.figure?.trimStart().startsWith('<svg'))
function onPick(item: MediaItem) {
  if (item.kind === 'image') content.uz.figure = item.url
  else content.uz.audio = item.url
  for (const l of ['ru', 'en'] as const) {
    if (item.kind === 'image') delete content[l].figure
    else delete content[l].audio
  }
}

const saving = ref(false)
async function save() {
  if (problem.value) {
    fail({ data: { statusMessage: problem.value } })
    return false
  }
  saving.value = true
  const kept = await props.keep({ type: meta.type, content: cleanContent.value, answer: answer.value, difficulty: meta.difficulty, points: meta.points })
  saving.value = false
  return kept
}
defineExpose({ save, saving, problem })
</script>

<template>
  <div class="@container space-y-6">
    <UAlert
      v-if="reports.length"
      color="error"
      variant="soft"
      icon="i-lucide-flag"
      :title="`${reports.length} open ${reports.length === 1 ? 'report' : 'reports'} from students`"
      class="shrink-0"
      data-testid="reports"
    >
      <template #description>
        <ul class="mt-1 space-y-1">
          <li
            v-for="(r, i) in reports"
            :key="i"
          >
            <span class="font-semibold">{{ REPORT_LABEL[r.reason] }}</span>
            <span v-if="r.note"> — “{{ r.note }}”</span>
            <span class="text-muted"> · {{ new Date(r.createdAt).toLocaleDateString() }}</span>
          </li>
        </ul>
      </template>
      <template #actions>
        <UButton
          label="Fixed"
          icon="i-lucide-check"
          color="neutral"
          variant="outline"
          size="sm"
          :loading="resolving"
          data-testid="reports-fixed"
          @click="closeReports('fixed')"
        />
        <UButton
          label="Not a mistake"
          color="neutral"
          variant="ghost"
          size="sm"
          :disabled="resolving"
          data-testid="reports-dismissed"
          @click="closeReports('dismissed')"
        />
      </template>
    </UAlert>
    <div class="grid gap-6 @4xl:grid-cols-[minmax(0,1fr)_28rem]">
      <div class="@container space-y-6">
        <UCard>
          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField label="Type">
              <USelect
                v-model="typeChoice"
                :items="typeItems"
                class="w-full"
                data-testid="type"
              />
            </UFormField>
            <div class="flex gap-6">
              <UFormField
                label="Points"
                help="How much it counts."
              >
                <UInputNumber
                  v-model="meta.points"
                  :min="1"
                  :max="100"
                  class="w-28"
                  data-testid="points"
                />
              </UFormField>
              <UFormField
                :label="`Difficulty: ${meta.difficulty}`"
                class="min-w-0 flex-1"
              >
                <USlider
                  v-model="meta.difficulty"
                  :min="1"
                  :max="5"
                  class="pt-2.5"
                />
              </UFormField>
            </div>
          </div>
          <p
            v-if="answers"
            class="mt-4 text-sm text-muted"
          >
            Answered {{ plural(answers, 'time') }}. Marks already given stay as they are.
          </p>
        </UCard>

        <UCard :ui="{ body: 'grid gap-5 sm:grid-cols-2' }">
          <template #header>
            <span class="font-semibold text-highlighted">Picture and recording</span>
            <p class="text-xs text-muted">
              Shown in every language.
            </p>
          </template>
          <div class="space-y-2">
            <p class="text-sm font-medium text-highlighted">
              Picture
            </p>
            <div
              v-if="content.uz.figure"
              class="overflow-hidden rounded-lg border border-default bg-white p-2"
            >
              <!-- eslint-disable vue/no-v-html -->
              <div
                v-if="figureIsSvg"
                class="max-h-48 [&_svg]:mx-auto [&_svg]:max-h-44 [&_svg]:w-auto"
                v-html="content.uz.figure"
              />
              <!-- eslint-enable vue/no-v-html -->
              <img
                v-else
                :src="content.uz.figure"
                alt=""
                class="mx-auto max-h-44"
                data-testid="figure-img"
              >
            </div>
            <div class="flex gap-2">
              <UButton
                :label="content.uz.figure ? 'Replace' : 'Add picture'"
                icon="i-lucide-image-plus"
                size="sm"
                color="neutral"
                variant="outline"
                data-testid="add-figure"
                @click="pickerKind = 'image'"
              />
              <UButton
                v-if="content.uz.figure"
                label="Remove"
                icon="i-lucide-x"
                size="sm"
                color="neutral"
                variant="ghost"
                @click="content.uz.figure = undefined"
              />
            </div>
          </div>
          <div class="space-y-2">
            <p class="text-sm font-medium text-highlighted">
              Recording <span class="font-normal text-muted">· for listening tasks</span>
            </p>
            <audio
              v-if="content.uz.audio"
              :src="content.uz.audio"
              controls
              preload="metadata"
              class="w-full"
              data-testid="audio-player"
            />
            <div class="flex gap-2">
              <UButton
                :label="content.uz.audio ? 'Replace' : 'Add recording'"
                icon="i-lucide-audio-lines"
                size="sm"
                color="neutral"
                variant="outline"
                data-testid="add-audio"
                @click="pickerKind = 'audio'"
              />
              <UButton
                v-if="content.uz.audio"
                label="Remove"
                icon="i-lucide-x"
                size="sm"
                color="neutral"
                variant="ghost"
                @click="content.uz.audio = undefined"
              />
            </div>
          </div>
          <AdminMediaPicker
            :open="pickerKind !== null"
            :kind="pickerKind ?? 'image'"
            @update:open="v => { if (!v) pickerKind = null }"
            @pick="onPick"
          />
        </UCard>

        <UCard :ui="{ body: 'space-y-5' }">
          <template #header>
            <div class="flex items-center justify-between gap-3">
              <span class="font-semibold text-highlighted">Text</span>
              <UDropdownMenu
                :items="aiItems"
                :content="{ align: 'start' }"
              >
                <UButton
                  label="AI"
                  icon="i-lucide-sparkles"
                  size="xs"
                  color="neutral"
                  variant="soft"
                  :loading="!!aiBusy"
                  class="me-auto"
                  data-testid="ai-menu"
                />
              </UDropdownMenu>
              <UTabs
                v-model="shown"
                :items="langTabs"
                :content="false"
                size="xs"
              />
            </div>
          </template>
          <UAlert
            v-if="shown !== 'uz'"
            :title="`Optional. Leave the question empty to show Uzbek to ${shown.toUpperCase()} students.`"
            color="neutral"
            variant="subtle"
            icon="i-lucide-languages"
          />
          <UFormField
            label="Question"
            :required="shown === 'uz'"
            help="Add formulas with the Formula button (or Ctrl+M). Paste or drop a picture to put it in the text."
          >
            <AdminTextField
              v-model="content[shown].stem"
              multiline
              :rows="4"
              testid="stem"
            />
          </UFormField>
          <UButton
            v-if="meta.type === 'blanks'"
            icon="i-lucide-text-cursor-input"
            label="Add a blank"
            color="neutral"
            variant="soft"
            size="sm"
            data-testid="add-blank"
            @click="addBlank"
          />

          <UFormField
            v-if="meta.type === 'order'"
            label="In the right order"
            help="Learners get them mixed."
          >
            <div class="space-y-2">
              <div
                v-for="(_, i) in content[shown].items"
                :key="i"
                class="flex items-start gap-2"
              >
                <span class="mt-2 w-5 shrink-0 text-sm text-muted tabular">{{ i + 1 }}</span>
                <AdminTextField
                  v-model="content[shown].items![i]!"
                  :testid="`item-${i}`"
                  class="flex-1"
                />
                <UButton
                  v-if="content.uz.items!.length > 3"
                  icon="i-lucide-x"
                  size="xs"
                  color="neutral"
                  variant="ghost"
                  class="mt-1"
                  :aria-label="`Remove row ${i + 1}`"
                  @click="removeItem(i)"
                />
              </div>
              <UButton
                v-if="content.uz.items!.length < 8"
                label="Add a row"
                icon="i-lucide-plus"
                size="sm"
                color="neutral"
                variant="ghost"
                @click="addItem"
              />
            </div>
          </UFormField>

          <UFormField
            v-if="meta.type === 'single' || meta.type === 'multi'"
            label="Options"
          >
            <div class="space-y-2">
              <div
                v-for="(_, i) in content[shown].options"
                :key="i"
                class="flex items-start gap-2"
              >
                <UBadge
                  :label="LETTERS[i]"
                  :color="(meta.type === 'multi' ? ans.choices.includes(LETTERS[i]!) : ans.choice === LETTERS[i]) ? 'success' : 'neutral'"
                  variant="soft"
                  class="mt-1.5 w-7 justify-center"
                />
                <AdminTextField
                  v-model="content[shown].options![i]!"
                  :testid="`option-${i}`"
                  class="flex-1"
                />
                <UButton
                  v-if="content.uz.options!.length > 2"
                  icon="i-lucide-x"
                  size="xs"
                  color="neutral"
                  variant="ghost"
                  class="mt-1"
                  aria-label="Remove option"
                  @click="removeOption(i)"
                />
              </div>
              <UButton
                v-if="content.uz.options!.length < (meta.type === 'multi' ? 8 : 6)"
                label="Add option"
                icon="i-lucide-plus"
                size="sm"
                color="neutral"
                variant="ghost"
                @click="addOption"
              />
            </div>
          </UFormField>

          <UFormField
            v-if="meta.type === 'two_part'"
            label="Parts"
          >
            <div class="space-y-2">
              <UInput
                v-for="(p, i) in content[shown].parts"
                :key="p.key"
                v-model="p.label"
                :placeholder="`Part ${p.key})`"
                class="w-full"
              >
                <template #leading>
                  <UBadge
                    :label="`${p.key})`"
                    color="neutral"
                    variant="soft"
                    size="sm"
                  />
                </template>
                <template #trailing>
                  <UButton
                    v-if="content.uz.parts!.length > 2"
                    icon="i-lucide-x"
                    size="xs"
                    color="neutral"
                    variant="link"
                    aria-label="Remove part"
                    @click="removePart(i)"
                  />
                </template>
              </UInput>
              <UButton
                v-if="content.uz.parts!.length < 6"
                label="Add part"
                icon="i-lucide-plus"
                size="sm"
                color="neutral"
                variant="ghost"
                @click="addPart"
              />
            </div>
          </UFormField>

          <div
            v-if="meta.type === 'matching'"
            class="grid gap-4 md:grid-cols-2"
          >
            <UFormField label="Items (1, 2, 3 …)">
              <div class="space-y-2">
                <UInput
                  v-for="(_, i) in content[shown].left"
                  :key="i"
                  v-model="content[shown].left![i]"
                  class="w-full"
                >
                  <template #leading>
                    <UBadge
                      :label="String(i + 1)"
                      color="neutral"
                      variant="soft"
                      size="sm"
                    />
                  </template>
                  <template #trailing>
                    <UButton
                      v-if="content.uz.left!.length > 2"
                      icon="i-lucide-x"
                      size="xs"
                      color="neutral"
                      variant="link"
                      aria-label="Remove item"
                      @click="removeLeft(i)"
                    />
                  </template>
                </UInput>
                <UButton
                  v-if="content.uz.left!.length < 8"
                  label="Add item"
                  icon="i-lucide-plus"
                  size="sm"
                  color="neutral"
                  variant="ghost"
                  @click="addLeft"
                />
              </div>
            </UFormField>
            <UFormField label="Answers (A, B, C …)">
              <div class="space-y-2">
                <UInput
                  v-for="(_, i) in content[shown].right"
                  :key="i"
                  v-model="content[shown].right![i]"
                  class="w-full"
                >
                  <template #leading>
                    <UBadge
                      :label="LETTERS[i]"
                      color="neutral"
                      variant="soft"
                      size="sm"
                    />
                  </template>
                  <template #trailing>
                    <UButton
                      v-if="content.uz.right!.length > content.uz.left!.length"
                      icon="i-lucide-x"
                      size="xs"
                      color="neutral"
                      variant="link"
                      aria-label="Remove answer"
                      @click="removeRight(i)"
                    />
                  </template>
                </UInput>
                <UButton
                  v-if="content.uz.right!.length < 8"
                  label="Add answer"
                  icon="i-lucide-plus"
                  size="sm"
                  color="neutral"
                  variant="ghost"
                  @click="addRight"
                />
              </div>
            </UFormField>
          </div>

          <UFormField
            label="Solution"
            hint="Shown after answering"
          >
            <AdminTextField
              v-model="content[shown].solution!"
              multiline
              :rows="3"
              testid="solution"
            />
          </UFormField>
        </UCard>

        <UCard :ui="{ body: 'space-y-4' }">
          <template #header>
            <span class="font-semibold text-highlighted">Answer key</span>
          </template>
          <URadioGroup
            v-if="meta.type === 'single'"
            v-model="ans.choice"
            :items="letters"
            orientation="horizontal"
            variant="table"
            data-testid="key-choice"
          />
          <UCheckboxGroup
            v-else-if="meta.type === 'multi'"
            v-model="ans.choices"
            :items="letters"
            orientation="horizontal"
            variant="table"
          />
          <URadioGroup
            v-else-if="meta.type === 'true_false'"
            v-model="ans.truth"
            :items="[{ label: 'True', value: 'T' }, { label: 'False', value: 'F' }]"
            orientation="horizontal"
            variant="table"
            data-testid="key-truth"
          />
          <div
            v-else-if="meta.type === 'blanks'"
            class="space-y-3"
          >
            <p
              v-if="!blanks.length"
              class="text-sm text-muted"
            >
              Put a blank in the question first.
            </p>
            <UFormField
              v-for="k in blanks"
              :key="k"
              :label="`Blank ${k}`"
              :help="k === blanks.at(-1) ? 'A word or a number. Put a semicolon between answers that are all right.' : undefined"
            >
              <UInput
                v-model="ans.blanks[k]"
                class="w-full sm:max-w-sm"
                :data-testid="`key-blank-${k}`"
              />
            </UFormField>
          </div>
          <div
            v-else-if="meta.type === 'text'"
            class="space-y-4"
          >
            <UFormField
              label="Right answer"
              help="Put a semicolon between answers that are all right: colour; color."
            >
              <UInput
                v-model="ans.text"
                class="w-full"
                data-testid="key-text"
              />
            </UFormField>
            <div class="flex flex-wrap items-end gap-x-8 gap-y-4">
              <UFormField label="Slips to forgive">
                <USelect
                  v-model="ans.typos"
                  :items="[{ label: 'None', value: 0 }, { label: 'One wrong letter', value: 1 }, { label: 'Two wrong letters', value: 2 }]"
                  class="w-44"
                  data-testid="key-typos"
                />
              </UFormField>
              <USwitch
                v-model="ans.exact"
                label="Capital letters count"
              />
            </div>
          </div>
          <p
            v-else-if="meta.type === 'order'"
            class="text-sm text-muted"
          >
            The order you wrote above is the right one.
          </p>
          <div
            v-else-if="meta.type === 'essay'"
            class="space-y-4"
          >
            <div class="grid gap-4 sm:grid-cols-2">
              <UFormField
                label="Fewest words"
                hint="Optional"
              >
                <UInputNumber
                  v-model="ans.min"
                  :min="1"
                  :max="1000"
                  class="w-full"
                  data-testid="key-min"
                />
              </UFormField>
              <UFormField
                label="Most words"
                hint="Optional"
              >
                <UInputNumber
                  v-model="ans.max"
                  :min="1"
                  :max="1000"
                  class="w-full"
                />
              </UFormField>
            </div>
            <UFormField
              label="What to look for"
              help="Learners do not see it. The one who marks does, and so does AI when it helps."
            >
              <UTextarea
                v-model="ans.rubric"
                :rows="3"
                :maxrows="10"
                autoresize
                :maxlength="2000"
                placeholder="Five sentences about the family, past tense, full stops and capital letters."
                class="w-full"
                data-testid="key-rubric"
              />
            </UFormField>
          </div>
          <div
            v-else-if="meta.type === 'number'"
            class="grid gap-4 sm:grid-cols-2"
          >
            <UFormField
              label="Number"
              help="4, -2,5, 0.75 or 7/8"
            >
              <UInput
                v-model="ans.number"
                class="w-full"
                data-testid="key-number"
              />
            </UFormField>
            <UFormField
              label="Tolerance"
              help="0 means exact"
            >
              <UInputNumber
                v-model="ans.tolerance"
                :min="0"
                :step="0.01"
                class="w-full"
              />
            </UFormField>
            <UFormField
              :label="`Unit (${shown.toUpperCase()})`"
              hint="Optional"
              help="Stands after the box: kg, so‘m, cm"
            >
              <UInput
                v-model="content[shown].unit"
                :maxlength="20"
                class="w-full"
                data-testid="unit"
              />
            </UFormField>
          </div>
          <UFormField
            v-else-if="meta.type === 'expression'"
            label="Expression"
            help="Any equivalent form is accepted, e.g. 2(x+1) = 2x+2."
          >
            <UInput
              v-model="ans.expression"
              class="w-full"
              data-testid="key-expression"
            />
          </UFormField>
          <div
            v-else-if="meta.type === 'two_part'"
            class="space-y-3"
          >
            <div
              v-for="p in content.uz.parts"
              :key="p.key"
              class="flex items-center gap-2"
            >
              <UBadge
                :label="`${p.key})`"
                color="neutral"
                variant="soft"
              />
              <USelect
                v-model="ans.parts[p.key]!.kind"
                :items="kindItems"
                class="w-36"
              />
              <UInput
                v-model="ans.parts[p.key]!.value"
                class="flex-1"
              />
            </div>
          </div>
          <div
            v-else-if="meta.type === 'matching'"
            class="grid gap-3 sm:grid-cols-2"
          >
            <UFormField
              v-for="(_, i) in content.uz.left"
              :key="i"
              :label="`${i + 1}. ${content.uz.left![i] || '…'}`"
            >
              <URadioGroup
                v-model="ans.match[String(i + 1)]"
                :items="rightLetters"
                orientation="horizontal"
                variant="table"
                size="sm"
              />
            </UFormField>
          </div>
        </UCard>
      </div>

      <div class="space-y-4 @4xl:sticky @4xl:top-0 @4xl:self-start">
        <UAlert
          v-if="problem"
          :title="problem"
          color="warning"
          variant="subtle"
          icon="i-lucide-triangle-alert"
          data-testid="problem"
        />
        <UCard :ui="{ body: 'space-y-4' }">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="font-semibold text-highlighted">Preview · {{ shown.toUpperCase() }}</span>
              <USwitch
                v-model="showKey"
                label="Show key"
                size="sm"
              />
            </div>
          </template>
          <QuestionView
            :key="`${meta.type}-${shown}`"
            v-model="tryGiven"
            :question="preview"
            :reveal="showKey && !problem ? { key: choiceKey(answer), parts: tryResult?.parts, correct: tryResult?.correct } : null"
          />
          <UAlert
            v-if="tryResult"
            :title="tryResult.waiting ? 'This answer waits to be marked' : tryResult.correct ? 'The checker accepts this answer' : tryResult.share > 0 ? `Partly right (${Math.round(tryResult.share * 100)}%)` : 'The checker marks this wrong'"
            :color="tryResult.waiting ? 'info' : tryResult.correct ? 'success' : tryResult.share > 0 ? 'warning' : 'error'"
            variant="soft"
          />
          <USeparator v-if="content[shown].solution" />
          <MathText
            v-if="content[shown].solution"
            :text="content[shown].solution!"
            class="text-sm text-toned"
          />
        </UCard>
      </div>
    </div>
  </div>
</template>
