<script setup lang="ts">
/**
 * Writing or changing a bank question, with a live preview: on its own page (admin/questions/:id)
 * and in the course builder's side panel. The page or the panel draws the Save buttons and calls `save`.
 */
const props = defineProps<{ question: LoadedQuestion | null, /** Topic for a new question. */ topicId?: number, /** Opened from a course: no topic, exams or source to fill in. */ inCourse?: boolean }>()
const emit = defineEmits<{ saved: [{ id: number, status: string, stem: string }], deleted: [] }>()
const isNew = !props.question
const id = props.question?.id ?? null
const { ok, fail } = useAdminToast()
const { items: topicItems } = useTopicItems()

type PartKey = { kind: 'number' | 'expression', value: string }
const blank = (): QuestionText => ({ stem: '', options: ['', '', '', ''], parts: [{ key: 'a', label: '' }, { key: 'b', label: '' }], left: ['', '', ''], right: ['', '', '', ''], items: ['', '', ''], unit: '', solution: '' })
const meta = reactive({ topicId: props.topicId as number | undefined, type: 'single' as QuestionType, difficulty: 2, exams: props.inCourse ? [] : ['pm', 'ax', 'mu'], source: '', status: 'draft' as 'draft' | 'published' })
const content = reactive<Record<Lang, QuestionText>>({ uz: blank(), ru: blank(), en: blank() })
const ans = reactive({ choices: [] as string[], truth: 'T', text: '', typos: 0, exact: false, blanks: {} as Record<string, string>, min: null as number | null, max: null as number | null, rubric: '', choice: 'A', number: '', tolerance: 0, expression: '', parts: { a: { kind: 'number', value: '' }, b: { kind: 'number', value: '' } } as Record<string, PartKey>, match: {} as Record<string, string> })
const info = ref<{ answers: number, usedIn: LoadedQuestion['usedIn'] } | null>(null)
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
  Object.assign(meta, { topicId: q.topicId, type: q.type, difficulty: q.difficulty, exams: q.exams, source: q.source ?? '', status: q.status })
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
  info.value = { answers: q.answers, usedIn: q.usedIn }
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
  const n = Math.max(0, ...blanksOf(content[lang.value].stem).map(Number)) + 1
  content[lang.value].stem = `${content[lang.value].stem.trimEnd()} {{${n}}}`.trimStart()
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
  // Pictures, reading texts and layout come from the generators and are kept as they are.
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
const problem = computed(() => (meta.topicId ? questionProblem(meta.type, cleanContent.value, answer.value) : 'Choose a topic.'))

// Preview, with a try-it box that marks with the real checker.
const lang = ref<Lang>('uz')
const blanks = computed(() => blanksOf(content.uz.stem))
const langTabs = LANGS.map(l => ({ label: l.toUpperCase(), value: l }))
const preview = computed(() => toPublic({ id: id ?? 0, type: meta.type, topicId: meta.topicId ?? 0, content: { ...cleanContent.value, [lang.value]: cleanText(content[lang.value]) } }, lang.value))
const tryGiven = ref<Given | null>(null)
watch(() => meta.type, () => { tryGiven.value = null })
const tryResult = computed(() => (isBlank(tryGiven.value) || problem.value ? null : markAnswer(answer.value, tryGiven.value)))
const showKey = ref(false)

const typeItems = Object.entries(TYPE_LABELS).map(([value, label]) => ({ label, value, icon: TYPE_ICONS[value as QuestionType] }))
const examItems = [{ label: 'Prezident maktablari', value: 'pm' }, { label: 'Al-Xorazmiy', value: 'ax' }, { label: 'Mirzo Ulug‘bek', value: 'mu' }]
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
    lang.value = 'ru'
  } catch (e) {
    fail(e)
  } finally {
    aiBusy.value = null
  }
}
async function aiSolution() {
  aiBusy.value = 'solution'
  try {
    const r = await $fetch<{ solution: string }>('/api/admin/ai/question', { method: 'POST', body: { action: 'solution', type: meta.type, content: cleanContent.value, answer: answer.value, langs: [lang.value] } })
    content[lang.value].solution = r.solution
    ok('Solution written. Check it before saving.')
  } catch (e) {
    fail(e)
  } finally {
    aiBusy.value = null
  }
}
const aiItems = computed(() => [[
  { label: 'Translate into Russian and English', icon: 'i-lucide-languages', onSelect: aiTranslate, disabled: !content.uz.stem.trim() },
  { label: `Write the solution (${lang.value.toUpperCase()})`, icon: 'i-lucide-lightbulb', onSelect: aiSolution, disabled: !content.uz.stem.trim() || !!problem.value }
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
async function save(status?: 'draft' | 'published') {
  if (status) meta.status = status
  if (problem.value) return fail({ data: { statusMessage: problem.value } })
  saving.value = true
  try {
    const body = { topicId: meta.topicId, type: meta.type, content: cleanContent.value, answer: answer.value, difficulty: meta.difficulty, exams: meta.exams, source: meta.source.trim() || null, status: meta.status }
    const saved = isNew
      ? await $fetch<{ id: number }>('/api/admin/questions', { method: 'POST', body })
      : (await $fetch(`/api/admin/questions/${id}`, { method: 'PUT', body }), { id: id! })
    if (!props.inCourse) ok(isNew ? 'Question created' : 'Question saved')
    emit('saved', { id: saved.id, status: meta.status, stem: cleanContent.value.uz.stem })
  } catch (e) {
    fail(e)
  } finally {
    saving.value = false
  }
}
const deleteOpen = ref(false)
async function remove() {
  try {
    await $fetch(`/api/admin/questions/${id}`, { method: 'DELETE' })
    ok('Question deleted')
    emit('deleted')
  } catch (e) {
    fail(e)
    deleteOpen.value = false
  }
}
defineExpose({ save, saving, problem, meta, remove: () => { deleteOpen.value = true } })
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
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <UFormField
              v-if="!inCourse"
              label="Topic"
              required
              class="lg:col-span-2"
            >
              <USelectMenu
                v-model="meta.topicId"
                :items="topicItems"
                value-key="value"
                placeholder="Choose a topic"
                class="w-full"
                data-testid="topic"
              />
            </UFormField>
            <UFormField
              label="Type"
              :class="inCourse ? 'lg:col-span-2' : ''"
            >
              <USelect
                v-model="meta.type"
                :items="typeItems"
                class="w-full"
                data-testid="type"
              />
            </UFormField>
            <UFormField
              :label="`Difficulty: ${meta.difficulty}`"
              :class="inCourse ? 'lg:col-span-2' : ''"
            >
              <USlider
                v-model="meta.difficulty"
                :min="1"
                :max="5"
                class="pt-2.5"
              />
            </UFormField>
            <UFormField
              v-if="!inCourse"
              label="Exams"
              class="lg:col-span-2"
            >
              <USelectMenu
                v-model="meta.exams"
                :items="examItems"
                value-key="value"
                multiple
                class="w-full"
              />
            </UFormField>
            <UFormField
              v-if="!inCourse"
              label="Source"
              hint="Optional"
              class="lg:col-span-2"
            >
              <UInput
                v-model="meta.source"
                placeholder="e.g. MS 2025, variant 3"
                class="w-full"
              />
            </UFormField>
          </div>
          <div
            v-if="info && (info.answers || info.usedIn.length)"
            class="mt-4 flex flex-wrap gap-2"
          >
            <UBadge
              :label="`${info.answers} answers`"
              color="neutral"
              variant="subtle"
            />
            <UBadge
              v-for="x in info.usedIn"
              :key="x.id"
              :label="`In ${x.title}`"
              color="info"
              variant="subtle"
            />
          </div>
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
                v-model="lang"
                :items="langTabs"
                :content="false"
                size="xs"
              />
            </div>
          </template>
          <UAlert
            v-if="lang !== 'uz'"
            :title="`Optional. Leave the question empty to show Uzbek to ${lang.toUpperCase()} students.`"
            color="neutral"
            variant="subtle"
            icon="i-lucide-languages"
          />
          <UFormField
            label="Question"
            :required="lang === 'uz'"
            help="Add formulas with the Formula button (or Ctrl+M). Paste or drop a picture to put it in the text."
          >
            <AdminTextField
              v-model="content[lang].stem"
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
                v-for="(_, i) in content[lang].items"
                :key="i"
                class="flex items-start gap-2"
              >
                <span class="mt-2 w-5 shrink-0 text-sm text-muted tabular">{{ i + 1 }}</span>
                <AdminTextField
                  v-model="content[lang].items![i]!"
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
                v-for="(_, i) in content[lang].options"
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
                  v-model="content[lang].options![i]!"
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
                v-for="(p, i) in content[lang].parts"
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
                  v-for="(_, i) in content[lang].left"
                  :key="i"
                  v-model="content[lang].left![i]"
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
                  v-for="(_, i) in content[lang].right"
                  :key="i"
                  v-model="content[lang].right![i]"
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
              v-model="content[lang].solution!"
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
              :label="`Unit (${lang.toUpperCase()})`"
              hint="Optional"
              help="Stands after the box: kg, so‘m, cm"
            >
              <UInput
                v-model="content[lang].unit"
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
        <UAlert
          v-else-if="!inCourse"
          title="Ready to publish"
          color="success"
          variant="subtle"
          icon="i-lucide-circle-check"
        />
        <UCard :ui="{ body: 'space-y-4' }">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="font-semibold text-highlighted">Preview · {{ lang.toUpperCase() }}</span>
              <USwitch
                v-model="showKey"
                label="Show key"
                size="sm"
              />
            </div>
          </template>
          <QuestionView
            :key="`${meta.type}-${lang}`"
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
          <USeparator v-if="content[lang].solution" />
          <MathText
            v-if="content[lang].solution"
            :text="content[lang].solution!"
            class="text-sm text-toned"
          />
        </UCard>
      </div>
    </div>

    <UModal
      v-model:open="deleteOpen"
      title="Delete this question?"
      description="Questions that have answers cannot be deleted; set them to draft instead."
    >
      <template #footer>
        <div class="flex w-full justify-end gap-2">
          <UButton
            label="Cancel"
            color="neutral"
            variant="ghost"
            @click="deleteOpen = false"
          />
          <UButton
            label="Delete"
            color="error"
            @click="remove"
          />
        </div>
      </template>
    </UModal>
  </div>
</template>
