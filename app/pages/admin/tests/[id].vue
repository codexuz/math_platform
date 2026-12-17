<script setup lang="ts">
import { refDebounced } from '@vueuse/core'

definePageMeta({ layout: 'admin', middleware: 'admin' })
const route = useRoute()
const isNew = route.params.id === 'new'
const id = isNew ? null : Number(route.params.id)
useSeoMeta({ title: isNew ? 'New test · Admin' : 'Test · Admin', robots: 'noindex' })
const { ok, fail } = useAdminToast()
const { items: topicItems } = useTopicItems()

interface Summary { id: number, type: QuestionType, difficulty: number, status: string, topic: string, subject: Subject, stem: string }
interface Template { key: string, name: Localized, timeMin: number, sections: TemplateSection[], scale: TemplateScale }
const form = reactive({ exam: 'pm-screen', title: '', kind: 'mock' as 'mock' | 'predicted', status: 'draft' as 'draft' | 'published', position: 0 })
const ids = ref<number[]>([])
const known = ref(new Map<number, Summary>())
const template = ref<Template | null>(null)

const { data: templates } = await useFetch<Template[]>('/api/admin/templates', { default: () => [] })
const templateItems = computed(() => templates.value.map(t => ({ label: `${t.name.uz} (${t.key})`, value: t.key })))
if (isNew) {
  if (typeof route.query.exam === 'string' && templates.value.some(t => t.key === route.query.exam)) form.exam = route.query.exam
  template.value = templates.value.find(t => t.key === form.exam) ?? null
} else {
  const { data, error } = await useFetch<typeof form & { questionIds: number[], template: Template, questions: Summary[] }>(`/api/admin/tests/${id}`)
  if (error.value || !data.value) throw createError({ statusCode: 404, statusMessage: 'Test not found', fatal: true })
  Object.assign(form, { exam: data.value.exam, title: data.value.title, kind: data.value.kind, status: data.value.status, position: data.value.position })
  ids.value = [...data.value.questionIds]
  template.value = data.value.template
  for (const q of data.value.questions) known.value.set(q.id, q)
}
// A new test can still change its format; the positions start again.
watch(() => form.exam, (key) => {
  if (!isNew) return
  template.value = templates.value.find(t => t.key === key) ?? null
  ids.value = []
})
const length = computed(() => (template.value ? templateLength(template.value.sections) : 0))
watch(length, (n) => {
  if (ids.value.length < n) ids.value = [...ids.value, ...Array(n - ids.value.length).fill(0)]
  if (ids.value.length > n) ids.value = ids.value.slice(0, n)
}, { immediate: true })

const rows = computed(() => Array.from({ length: length.value }, (_, i) => {
  const section = template.value ? sectionAt(template.value.sections, i + 1) : undefined
  const q = known.value.get(ids.value[i] ?? 0)
  const subject = section ? sectionSubject(section) : null
  const issue = !q
    ? null
    : section && q.type !== section.type
      ? `Needs ${TYPE_LABELS[section.type]}`
      : subject && q.subject !== subject ? `Needs a ${SUBJECT_LABELS[subject]} question` : q.status !== 'published' ? 'Draft question' : null
  return { n: i + 1, section, q, issue }
}))
const filled = computed(() => ids.value.filter(Boolean).length)
const issues = computed(() => rows.value.filter(r => r.issue).length)

// The paper at a glance: marks, difficulty spread and how many topics it covers.
const stats = computed(() => {
  const qs = rows.value.map(r => r.q).filter((q): q is Summary => !!q)
  const byDiff = [1, 2, 3, 4, 5].map(d => qs.filter(q => q.difficulty === d).length)
  const points = template.value?.sections.reduce((a, s) => a + (s.to - s.from + 1) * s.points, 0) ?? 0
  return {
    points,
    byDiff,
    maxDiff: Math.max(1, ...byDiff),
    avg: qs.length ? (qs.reduce((a, q) => a + q.difficulty, 0) / qs.length).toFixed(1) : '—',
    topics: new Set(qs.map(q => q.topic)).size
  }
})
const sectionFilled = (s: TemplateSection) => ids.value.slice(s.from - 1, s.to).filter(Boolean).length

// Moving questions within a section (positions outside it need another type).
function move(i: number, by: -1 | 1) {
  const j = i + by
  const next = [...ids.value]
  ;[next[i], next[j]] = [next[j]!, next[i]!]
  ids.value = next
}
function clearSection(s: TemplateSection) {
  const next = [...ids.value]
  for (let i = s.from - 1; i < s.to; i++) next[i] = 0
  ids.value = next
}

// Picker
const pickAt = ref<number | null>(null)
const search = ref('')
const searchQ = refDebounced(search, 300)
const pickTopic = ref<number | undefined>()
const pickDifficulty = ref<number | undefined>()
const difficultyItems = [{ label: 'Any difficulty', value: undefined }, ...[1, 2, 3, 4, 5].map(d => ({ label: `Difficulty ${d}`, value: d }))]
const pickSection = computed(() => (pickAt.value === null ? undefined : rows.value[pickAt.value]?.section))
const pickType = computed(() => pickSection.value?.type)
const pickSubject = computed(() => (pickSection.value ? sectionSubject(pickSection.value) ?? undefined : undefined))
const pickHint = computed(() => `Published ${pickSubject.value ? `${SUBJECT_LABELS[pickSubject.value]} ` : ''}questions of the type this position needs.`)
type PoolItem = Summary & { topicId: number }
const pool = ref<{ items: PoolItem[], total: number } | null>(null)
const poolStatus = ref<'idle' | 'pending' | 'success' | 'error'>('idle')
let poolSeq = 0
async function loadPool() {
  if (pickAt.value === null) return
  const seq = ++poolSeq
  poolStatus.value = 'pending'
  try {
    const r = await $fetch<{ items: PoolItem[], total: number }>('/api/admin/questions', {
      query: { type: pickType.value, subject: pickSubject.value, status: 'published', q: searchQ.value || undefined, topic: pickTopic.value && pickTopic.value > 0 ? pickTopic.value : undefined, difficulty: pickDifficulty.value, pageSize: 40 }
    })
    if (seq !== poolSeq) return
    pool.value = r
    poolStatus.value = 'success'
  } catch (e) {
    if (seq === poolSeq) poolStatus.value = 'error'
    fail(e)
  }
}
watch([pickAt, searchQ, pickTopic, pickDifficulty], loadPool)
function openPicker(i: number) {
  pickAt.value = i
  search.value = ''
  peek.value = null
}
function choose(q: Summary) {
  if (pickAt.value === null) return
  const dup = ids.value.indexOf(q.id)
  if (dup !== -1 && dup !== pickAt.value) return fail({ data: { statusMessage: `Already at position ${dup + 1}.` } })
  known.value.set(q.id, q)
  ids.value[pickAt.value] = q.id
  pickAt.value = null
}

// A question as students see it, with its key: in the picker (one at a time) and in the preview.
interface Previewed { question: PublicQuestion, key: string | string[] | null, answer: string, difficulty: number }
const previewLang = ref<Lang>('uz')
async function fetchPreview(list: number[]) {
  return $fetch<Previewed[]>('/api/admin/tests/preview', { method: 'POST', body: { ids: list, lang: previewLang.value } })
}
const peek = ref<Previewed | null>(null)
async function togglePeek(qid: number) {
  if (peek.value?.question.id === qid) return (peek.value = null)
  try {
    peek.value = (await fetchPreview([qid]))[0] ?? null
  } catch (e) {
    fail(e)
  }
}

const previewing = ref(false)
const paper = ref<Previewed[]>([])
const paperLoading = ref(false)
async function loadPaper() {
  paperLoading.value = true
  try {
    paper.value = await fetchPreview(ids.value.filter(Boolean))
  } catch (e) {
    fail(e)
  } finally {
    paperLoading.value = false
  }
}
watch([previewing, previewLang], ([on]) => { if (on) loadPaper() })
const paperRows = computed(() => {
  const byId = new Map(paper.value.map(p => [p.question.id, p]))
  return rows.value.map(r => ({ ...r, p: r.q ? byId.get(r.q.id) : undefined }))
})

const filling = ref<number | 'all' | null>(null)
async function autofill(section?: TemplateSection) {
  filling.value = section ? section.from : 'all'
  try {
    const r = await $fetch<{ questionIds: number[], questions: Summary[] }>('/api/admin/tests/autofill', { method: 'POST', body: { exam: form.exam, keep: ids.value, sections: section ? [section.from] : undefined } })
    for (const q of r.questions) known.value.set(q.id, q)
    const before = filled.value
    ids.value = r.questionIds
    const added = filled.value - before
    ok(added ? `Added ${added} question${added > 1 ? 's' : ''}` : 'No more matching questions in the bank')
  } catch (e) {
    fail(e)
  } finally {
    filling.value = null
  }
}

const saving = ref(false)
async function save() {
  saving.value = true
  try {
    const body = { ...form, questionIds: ids.value }
    if (isNew) {
      const r = await $fetch<{ id: number }>('/api/admin/tests', { method: 'POST', body })
      ok('Test created')
      await navigateTo(`/admin/tests/${r.id}`, { replace: true })
    } else {
      await $fetch(`/api/admin/tests/${id}`, { method: 'PUT', body })
      ok('Saved')
    }
  } catch (e) {
    fail(e)
  } finally {
    saving.value = false
  }
}
async function duplicate() {
  try {
    const r = await $fetch<{ id: number }>('/api/admin/tests', { method: 'POST', body: { ...form, title: `${form.title} (copy)`.slice(0, 120), status: 'draft', questionIds: ids.value } })
    ok('Copied as a draft')
    await navigateTo(`/admin/tests/${r.id}`)
  } catch (e) {
    fail(e)
  }
}
const deleteOpen = ref(false)
async function remove() {
  try {
    await $fetch(`/api/admin/tests/${id}`, { method: 'DELETE' })
    ok('Test deleted')
    await navigateTo('/admin/tests')
  } catch (e) {
    fail(e)
    deleteOpen.value = false
  }
}
const kindItems = [{ label: 'Mock', value: 'mock' }, { label: 'Predicted', value: 'predicted' }]
const statusItems = [{ label: 'Draft', value: 'draft' }, { label: 'Published', value: 'published' }]
const langTabs = LANGS.map(l => ({ label: l.toUpperCase(), value: l }))
</script>

<template>
  <UDashboardPanel id="admin-test">
    <template #header>
      <AdminNavbar :title="isNew ? 'New test' : form.title || 'Test'">
        <template #right>
          <UButton
            v-if="!isNew"
            icon="i-lucide-trash-2"
            color="error"
            variant="ghost"
            aria-label="Delete"
            @click="deleteOpen = true"
          />
          <UButton
            v-if="!isNew"
            icon="i-lucide-copy"
            color="neutral"
            variant="ghost"
            aria-label="Duplicate"
            data-testid="duplicate"
            @click="duplicate"
          />
          <UButton
            :label="previewing ? 'Edit' : 'Preview'"
            :icon="previewing ? 'i-lucide-pencil' : 'i-lucide-eye'"
            color="neutral"
            variant="outline"
            :disabled="!filled"
            data-testid="preview"
            @click="previewing = !previewing"
          />
          <UButton
            label="Save"
            :loading="saving"
            :disabled="!form.title.trim()"
            data-testid="save-test"
            @click="save"
          />
        </template>
      </AdminNavbar>
      <UDashboardToolbar>
        <div class="flex w-full flex-wrap items-center gap-3 py-1">
          <UBadge
            :label="`${filled} / ${length} filled`"
            :color="filled === length ? 'success' : 'neutral'"
            variant="soft"
          />
          <UBadge
            v-if="issues"
            :label="`${issues} to fix`"
            color="warning"
            variant="soft"
          />
          <UTabs
            v-if="previewing"
            v-model="previewLang"
            :items="langTabs"
            :content="false"
            size="xs"
            class="ms-auto"
          />
          <UButton
            v-else
            label="Auto-fill empty positions"
            icon="i-lucide-wand-sparkles"
            size="sm"
            variant="soft"
            class="ms-auto"
            :loading="filling === 'all'"
            :disabled="filled === length"
            data-testid="autofill"
            @click="autofill()"
          />
        </div>
      </UDashboardToolbar>
    </template>

    <template #body>
      <div class="grid shrink-0 gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <UCard>
          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              label="Title"
              required
              class="sm:col-span-2"
            >
              <UInput
                v-model="form.title"
                placeholder="Variant 4"
                class="w-full"
                data-testid="title"
              />
            </UFormField>
            <UFormField
              label="Exam format"
              :hint="isNew ? undefined : 'Fixed once saved'"
              class="sm:col-span-2"
            >
              <USelect
                v-model="form.exam"
                :items="templateItems"
                :disabled="!isNew"
                class="w-full"
                data-testid="exam"
              />
            </UFormField>
            <UFormField label="Kind">
              <USelect
                v-model="form.kind"
                :items="kindItems"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Status">
              <USelect
                v-model="form.status"
                :items="statusItems"
                class="w-full"
              />
            </UFormField>
          </div>
        </UCard>
        <UCard :ui="{ body: 'space-y-3' }">
          <div class="grid grid-cols-3 gap-2 text-center">
            <div>
              <p class="text-lg font-bold text-highlighted tabular">
                {{ template?.timeMin ?? '—' }}
              </p>
              <p class="text-xs text-muted">
                minutes
              </p>
            </div>
            <div>
              <p class="text-lg font-bold text-highlighted tabular">
                {{ stats.points }}
              </p>
              <p class="text-xs text-muted">
                points
              </p>
            </div>
            <div>
              <p class="text-lg font-bold text-highlighted tabular">
                {{ stats.topics }}
              </p>
              <p class="text-xs text-muted">
                topics
              </p>
            </div>
          </div>
          <div>
            <p class="mb-1 flex justify-between text-xs text-muted">
              <span>Difficulty</span><span>average {{ stats.avg }}</span>
            </p>
            <div
              class="flex h-14 items-end gap-1.5"
              data-testid="difficulty-bars"
            >
              <div
                v-for="(n, d) in stats.byDiff"
                :key="d"
                class="flex flex-1 flex-col items-center gap-0.5"
              >
                <span class="text-[10px] text-muted tabular">{{ n || '' }}</span>
                <div
                  class="w-full rounded-t bg-primary/70"
                  :style="{ height: `${(n / stats.maxDiff) * 36 + 2}px`, opacity: 0.35 + d * 0.16 }"
                />
                <span class="text-[10px] text-dimmed">{{ d + 1 }}</span>
              </div>
            </div>
          </div>
        </UCard>
      </div>

      <!-- Preview: the paper as students get it, with the key under each question. -->
      <template v-if="previewing">
        <UProgress
          v-if="paperLoading"
          size="xs"
        />
        <UCard
          v-for="s in template?.sections ?? []"
          :key="`p${s.from}`"
          class="shrink-0"
          :ui="{ body: 'space-y-8' }"
        >
          <template #header>
            <span class="font-semibold text-highlighted">{{ s.from }}–{{ s.to }} · {{ s.label[previewLang] ?? s.label.uz }}</span>
          </template>
          <div
            v-for="r in paperRows.slice(s.from - 1, s.to)"
            :key="r.n"
            class="flex gap-3"
            :data-testid="`preview-${r.n}`"
          >
            <UBadge
              :label="String(r.n)"
              color="primary"
              variant="soft"
              class="h-7 w-9 shrink-0 justify-center tabular"
            />
            <div
              v-if="r.p"
              class="min-w-0 flex-1 space-y-2"
            >
              <QuestionView
                :question="r.p.question"
                :reveal="{ key: r.p.key }"
                with-passage
                disabled
              />
              <p class="text-sm text-success">
                <UIcon
                  name="i-lucide-key-round"
                  class="me-1 size-4 align-[-2px]"
                />
                <MathText
                  :text="r.p.answer"
                  inline
                />
              </p>
            </div>
            <span
              v-else
              class="text-sm text-dimmed"
            >Empty</span>
          </div>
        </UCard>
      </template>

      <template v-else>
        <UCard
          v-for="s in template?.sections ?? []"
          :key="s.from"
          class="shrink-0"
          :ui="{ body: 'p-0 sm:p-0' }"
        >
          <template #header>
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-semibold text-highlighted">{{ s.from }}–{{ s.to }} · {{ s.label.uz }}</span>
              <UBadge
                :label="TYPE_LABELS[s.type]"
                color="neutral"
                variant="subtle"
              />
              <UBadge
                :label="`${s.points} pt each`"
                color="neutral"
                variant="outline"
              />
              <span class="ms-auto text-xs text-muted tabular">{{ sectionFilled(s) }}/{{ s.to - s.from + 1 }}</span>
              <UButton
                icon="i-lucide-wand-sparkles"
                label="Fill"
                size="xs"
                color="neutral"
                variant="ghost"
                :loading="filling === s.from"
                :disabled="sectionFilled(s) === s.to - s.from + 1"
                :data-testid="`fill-${s.from}`"
                @click="autofill(s)"
              />
              <UButton
                icon="i-lucide-eraser"
                label="Clear"
                size="xs"
                color="neutral"
                variant="ghost"
                :disabled="!sectionFilled(s)"
                @click="clearSection(s)"
              />
            </div>
          </template>
          <div class="divide-y divide-default">
            <div
              v-for="r in rows.slice(s.from - 1, s.to)"
              :key="r.n"
              class="group flex items-center gap-3 px-4 py-2 sm:px-6"
              :data-testid="`pos-${r.n}`"
            >
              <UBadge
                :label="String(r.n)"
                :color="r.issue ? 'warning' : r.q ? 'primary' : 'neutral'"
                :variant="r.q ? 'soft' : 'outline'"
                class="w-9 justify-center tabular"
              />
              <div
                v-if="r.q"
                class="min-w-0 flex-1"
              >
                <MathText
                  :text="r.q.stem"
                  class="line-clamp-1 text-sm text-highlighted"
                />
                <p class="text-xs text-muted">
                  #{{ r.q.id }} · {{ r.q.topic }} · difficulty {{ r.q.difficulty }}<span
                    v-if="r.issue"
                    class="text-warning"
                  > · {{ r.issue }}</span>
                </p>
              </div>
              <span
                v-else
                class="flex-1 text-sm text-dimmed"
              >Empty</span>
              <div class="flex opacity-60 transition group-hover:opacity-100">
                <UButton
                  icon="i-lucide-arrow-up"
                  size="xs"
                  color="neutral"
                  variant="ghost"
                  aria-label="Move up"
                  :disabled="r.n === s.from"
                  @click="move(r.n - 1, -1)"
                />
                <UButton
                  icon="i-lucide-arrow-down"
                  size="xs"
                  color="neutral"
                  variant="ghost"
                  aria-label="Move down"
                  :disabled="r.n === s.to"
                  @click="move(r.n - 1, 1)"
                />
              </div>
              <UButton
                :icon="r.q ? 'i-lucide-replace' : 'i-lucide-plus'"
                size="xs"
                color="neutral"
                variant="ghost"
                :aria-label="r.q ? 'Replace' : 'Choose'"
                @click="openPicker(r.n - 1)"
              />
              <UButton
                v-if="r.q"
                icon="i-lucide-external-link"
                size="xs"
                color="neutral"
                variant="ghost"
                :to="`/admin/questions/${r.q.id}`"
                target="_blank"
                aria-label="Open question"
              />
              <UButton
                v-if="r.q"
                icon="i-lucide-x"
                size="xs"
                color="neutral"
                variant="ghost"
                aria-label="Clear"
                @click="ids[r.n - 1] = 0"
              />
            </div>
          </div>
        </UCard>
      </template>

      <USlideover
        :open="pickAt !== null"
        :title="pickAt !== null ? `Position ${pickAt + 1} · ${pickType ? TYPE_LABELS[pickType] : ''}` : ''"
        :description="pickHint"
        :ui="{ content: 'sm:max-w-xl' }"
        @update:open="v => { if (!v) pickAt = null }"
      >
        <template #body>
          <div class="space-y-3">
            <UInput
              v-model="search"
              icon="i-lucide-search"
              placeholder="Search text or #id"
              class="w-full"
              autofocus
            />
            <div class="grid grid-cols-2 gap-2">
              <USelectMenu
                v-model="pickTopic"
                :items="[{ label: 'Any topic', value: undefined }, ...topicItems]"
                value-key="value"
                placeholder="Any topic"
                size="sm"
                data-testid="pick-topic"
              />
              <USelect
                v-model="pickDifficulty"
                :items="difficultyItems"
                placeholder="Any difficulty"
                size="sm"
                data-testid="pick-difficulty"
              />
            </div>
            <div class="flex items-center justify-between text-xs text-muted">
              <span>{{ pool?.total ?? 0 }} matching</span>
              <UProgress
                v-if="poolStatus === 'pending'"
                size="xs"
                class="w-24"
              />
            </div>
            <div
              v-for="q in pool?.items ?? []"
              :key="q.id"
              class="rounded-lg border p-2.5"
              :class="ids.includes(q.id) ? 'border-primary/40 bg-primary/5' : 'border-default'"
            >
              <div class="flex items-start gap-2">
                <button
                  type="button"
                  class="min-w-0 flex-1 text-start disabled:opacity-50"
                  :disabled="ids.includes(q.id) && ids.indexOf(q.id) !== pickAt"
                  :data-testid="`pick-${q.id}`"
                  @click="choose(q)"
                >
                  <MathText
                    :text="q.stem"
                    class="line-clamp-2 text-sm text-highlighted"
                  />
                  <span class="text-xs text-muted">#{{ q.id }} · {{ q.topic }} · difficulty {{ q.difficulty }}{{ ids.includes(q.id) ? ` · at ${ids.indexOf(q.id) + 1}` : '' }}</span>
                </button>
                <UButton
                  :icon="peek?.question.id === q.id ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                  size="xs"
                  color="neutral"
                  variant="ghost"
                  aria-label="Preview"
                  @click="togglePeek(q.id)"
                />
              </div>
              <div
                v-if="peek?.question.id === q.id"
                class="mt-2 space-y-2 border-t border-default pt-3"
              >
                <QuestionView
                  :question="peek.question"
                  :reveal="{ key: peek.key }"
                  with-passage
                  disabled
                />
                <p class="text-sm text-success">
                  Answer: <MathText
                    :text="peek.answer"
                    inline
                  />
                </p>
              </div>
            </div>
            <UEmpty
              v-if="poolStatus === 'success' && !pool?.items.length"
              icon="i-lucide-search-x"
              title="No published questions match."
              variant="naked"
            />
          </div>
        </template>
      </USlideover>

      <UModal
        v-model:open="deleteOpen"
        title="Delete this test?"
        description="Tests that students have taken cannot be deleted; set them to draft instead."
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
    </template>
  </UDashboardPanel>
</template>
