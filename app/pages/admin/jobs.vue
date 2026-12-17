<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Jobs · Admin', robots: 'noindex' })
const { ok, fail } = useAdminToast()

type Status = 'queued' | 'active' | 'done' | 'failed'
interface Job {
  id: number
  type: string
  status: Status
  progress: number
  result: Record<string, unknown> | null
  error: string | null
  attempts: number
  createdAt: string
  startedAt: string | null
  finishedAt: string | null
  summary: Record<string, unknown>
}
const filter = ref<'all' | Status>('all')
const { data, refresh } = await useFetch<{ driver: 'redis' | 'memory', counts: Partial<Record<Status, number>>, items: Job[] }>('/api/admin/jobs', {
  query: computed(() => ({ status: filter.value === 'all' ? undefined : filter.value }))
})

// Refresh while anything is waiting or running.
const busy = computed(() => !!(data.value?.counts.queued || data.value?.counts.active))
let timer: ReturnType<typeof setInterval> | undefined
watch(busy, (b) => {
  clearInterval(timer)
  if (b && import.meta.client) timer = setInterval(() => refresh(), 1500)
}, { immediate: true })
onBeforeUnmount(() => clearInterval(timer))

const TYPE_NAMES: Record<string, string> = { 'media.process': 'Process upload', 'tests.generate': 'Generate tests', 'questions.import': 'Import questions', 'ai.generate': 'Write questions with AI' }
const statusColor = { queued: 'neutral', active: 'info', done: 'success', failed: 'error' } as const
const filterTabs = computed(() => [
  { label: 'All', value: 'all' },
  ...(['active', 'queued', 'failed', 'done'] as const).map(s => ({ label: `${s[0]!.toUpperCase()}${s.slice(1)} · ${data.value?.counts[s] ?? 0}`, value: s }))
])
function took(j: Job) {
  if (!j.startedAt) return ''
  const ms = new Date(j.finishedAt ?? Date.now()).getTime() - new Date(j.startedAt).getTime()
  return ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`
}
function describe(j: Job) {
  const r = j.result ?? {}
  const d = j.summary ?? {}
  if (j.type === 'tests.generate') return j.status === 'done' ? `${(r.tests as unknown[])?.length ?? 0} tests from ${r.distinctQuestions} questions` : `${d.count} × ${d.exam}`
  if (j.type === 'questions.import') return j.status === 'done' ? `${r.created} added, ${r.failed} skipped` : `${d.items} questions`
  if (j.type === 'ai.generate') return j.status === 'done' ? `${r.created} drafts in ${r.topic} · ${(r.rejected as unknown[])?.length ?? 0} rejected · ${r.model}` : `${d.count} × ${d.type}`
  if (j.type === 'media.process') return r.width ? `${r.width}×${r.height}` : r.durationSec ? `${r.durationSec} s` : `media #${d.mediaId}`
  return ''
}
const open = ref<Job | null>(null)

async function retry(j: Job) {
  try {
    await $fetch(`/api/admin/jobs/${j.id}/retry`, { method: 'POST' })
    ok('Queued again')
    await refresh()
  } catch (e) {
    fail(e)
  }
}

// New jobs.
const { data: templates } = await useFetch<{ key: string, name: Localized }[]>('/api/admin/templates', { default: () => [] })
const templateItems = computed(() => templates.value.map(t => ({ label: `${t.name.uz} (${t.key})`, value: t.key })))
const gen = reactive({ open: useRoute().query.generate === '1', exam: 'pm-screen', count: 5, title: 'Variant', kind: 'mock' as 'mock' | 'predicted', publish: false, sending: false })
async function startGenerate() {
  gen.sending = true
  try {
    await $fetch('/api/admin/jobs', { method: 'POST', body: { type: 'tests.generate', data: { exam: gen.exam, count: gen.count, title: gen.title, kind: gen.kind, publish: gen.publish } } })
    ok('Generating tests in the background')
    gen.open = false
    await refresh()
  } catch (e) {
    fail(e)
  } finally {
    gen.sending = false
  }
}

// Questions written by the AI model; they arrive as drafts to review.
const { items: topicItems } = useTopicItems()
const aiq = reactive({ open: false, topicId: undefined as number | undefined, type: 'single' as 'single' | 'multi' | 'number', count: 10, difficulty: 2, exams: ['pm', 'ax', 'mu'], lang: 'uz' as 'uz' | 'ru' | 'en', instructions: '', sending: false })
async function startAi() {
  aiq.sending = true
  try {
    await $fetch('/api/admin/jobs', { method: 'POST', body: { type: 'ai.generate', data: { topicId: aiq.topicId, type: aiq.type, count: aiq.count, difficulty: aiq.difficulty, exams: aiq.exams, lang: aiq.lang, instructions: aiq.instructions.trim() || undefined } } })
    ok('Writing questions in the background')
    aiq.open = false
    await refresh()
  } catch (e) {
    fail(e)
  } finally {
    aiq.sending = false
  }
}

const imp = reactive({ open: false, items: null as unknown[] | null, fileName: '', error: '', status: 'draft' as 'draft' | 'published', sending: false })
async function readImport(file?: File) {
  imp.items = null
  imp.error = ''
  if (!file) return
  imp.fileName = file.name
  try {
    const parsed = JSON.parse(await file.text())
    const items = Array.isArray(parsed) ? parsed : parsed?.items
    if (!Array.isArray(items) || !items.length) throw new Error('The file should hold a list of questions, or { "items": [...] }.')
    if (items.length > 5000) throw new Error('At most 5000 questions per file.')
    imp.items = items
  } catch (e) {
    imp.error = e instanceof Error ? e.message : 'Not a JSON file'
  }
}
async function startImport() {
  imp.sending = true
  try {
    await $fetch('/api/admin/jobs', { method: 'POST', body: { type: 'questions.import', data: { items: imp.items, status: imp.status } } })
    ok(`Importing ${imp.items!.length} questions in the background`)
    imp.open = false
    imp.items = null
    await refresh()
  } catch (e) {
    fail(e)
  } finally {
    imp.sending = false
  }
}
const sample = `[
  {
    "topic": "pm-arifmetika",
    "type": "single",
    "difficulty": 2,
    "exams": ["pm"],
    "content": { "uz": { "stem": "$12 \\\\cdot 5$ = ?", "options": ["50", "60", "70", "72"] } },
    "answer": { "kind": "choice", "value": "B" }
  }
]`
</script>

<template>
  <UDashboardPanel id="admin-jobs">
    <template #header>
      <AdminNavbar title="Jobs">
        <template #right>
          <UBadge
            v-if="data"
            :label="data.driver === 'redis' ? 'Redis queue' : 'In-process queue'"
            :icon="data.driver === 'redis' ? 'i-lucide-database-zap' : 'i-lucide-cpu'"
            color="neutral"
            variant="subtle"
          />
          <UButton
            label="Write with AI"
            icon="i-lucide-sparkles"
            color="neutral"
            variant="outline"
            data-testid="new-ai"
            @click="aiq.open = true"
          />
          <UButton
            label="Import questions"
            icon="i-lucide-file-json"
            color="neutral"
            variant="outline"
            data-testid="new-import"
            @click="imp.open = true"
          />
          <UButton
            label="Generate tests"
            icon="i-lucide-wand-sparkles"
            data-testid="new-generate"
            @click="gen.open = true"
          />
        </template>
      </AdminNavbar>
      <UDashboardToolbar>
        <UTabs
          v-model="filter"
          :items="filterTabs"
          :content="false"
          size="xs"
        />
      </UDashboardToolbar>
    </template>

    <template #body>
      <UCard :ui="{ body: 'p-0 sm:p-0' }">
        <div class="divide-y divide-default">
          <button
            v-for="j in data?.items ?? []"
            :key="j.id"
            type="button"
            class="flex w-full items-center gap-4 px-4 py-3 text-start hover:bg-elevated/50 sm:px-6"
            :data-testid="`job-${j.id}`"
            @click="open = j"
          >
            <span class="w-10 text-sm text-muted tabular">#{{ j.id }}</span>
            <div class="min-w-0 flex-1">
              <p class="text-sm font-medium text-highlighted">
                {{ TYPE_NAMES[j.type] ?? j.type }}
              </p>
              <p class="truncate text-xs text-muted">
                {{ describe(j) }}<template v-if="j.error">
                  · <span class="text-error">{{ j.error }}</span>
                </template>
              </p>
            </div>
            <UProgress
              v-if="j.status === 'active' || j.status === 'queued'"
              :model-value="j.status === 'queued' ? null : j.progress"
              size="sm"
              class="hidden w-40 sm:block"
            />
            <span class="hidden w-16 text-end text-xs text-muted tabular sm:block">{{ took(j) }}</span>
            <UBadge
              :label="j.status"
              :color="statusColor[j.status]"
              variant="soft"
              class="w-16 justify-center"
            />
            <UButton
              v-if="j.status === 'failed'"
              icon="i-lucide-rotate-ccw"
              size="xs"
              color="neutral"
              variant="ghost"
              aria-label="Retry"
              @click.stop="retry(j)"
            />
          </button>
        </div>
        <UEmpty
          v-if="!data?.items.length"
          icon="i-lucide-list-todo"
          title="No jobs"
          description="Uploads, test generation and imports run here in the background."
          variant="naked"
          class="py-10"
        />
      </UCard>

      <UModal
        :open="!!open"
        :title="open ? `${TYPE_NAMES[open.type] ?? open.type} · #${open.id}` : ''"
        :description="open ? `${open.status} · ${open.attempts} attempt${open.attempts === 1 ? '' : 's'} · ${took(open)}` : ''"
        @update:open="v => { if (!v) open = null }"
      >
        <template #body>
          <div
            v-if="open"
            class="space-y-3"
          >
            <UAlert
              v-if="open.error"
              :title="open.error"
              color="error"
              variant="subtle"
            />
            <div
              v-if="open.type === 'tests.generate' && open.result?.tests"
              class="space-y-1"
            >
              <ULink
                v-for="t in (open.result.tests as { id: number, title: string, filled: number, status: string }[])"
                :key="t.id"
                :to="`/admin/tests/${t.id}`"
                class="flex justify-between text-sm"
              >
                <span>{{ t.title }}</span>
                <span class="text-muted">{{ t.filled }}/{{ open.result.length }} · {{ t.status }}</span>
              </ULink>
            </div>
            <div
              v-if="open.type === 'ai.generate' && open.result"
              class="space-y-2 text-sm"
            >
              <UButton
                v-if="(open.result.created as number) > 0"
                :label="`Review ${open.result.created} draft questions`"
                icon="i-lucide-list-checks"
                size="sm"
                :to="`/admin/questions?ids=${(open.result.questionIds as number[]).join(',')}`"
              />
              <p
                v-for="(r, k) in (open.result.rejected as { stem: string, reason: string }[])"
                :key="k"
                class="text-xs text-muted"
              >
                Rejected: {{ r.stem || '—' }} · <span class="text-warning">{{ r.reason }}</span>
              </p>
            </div>
            <pre class="max-h-80 overflow-auto rounded-lg bg-elevated p-3 text-xs">{{ JSON.stringify({ input: open.summary, result: open.result }, null, 2) }}</pre>
          </div>
        </template>
      </UModal>

      <UModal
        v-model:open="gen.open"
        title="Generate test variants"
        description="Builds new tests from published bank questions, each as different from the others as the bank allows."
      >
        <template #body>
          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              label="Exam format"
              class="sm:col-span-2"
            >
              <USelect
                v-model="gen.exam"
                :items="templateItems"
                class="w-full"
                data-testid="gen-exam"
              />
            </UFormField>
            <UFormField label="Title">
              <UInput
                v-model="gen.title"
                class="w-full"
              />
            </UFormField>
            <UFormField label="How many">
              <UInputNumber
                v-model="gen.count"
                :min="1"
                :max="50"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Kind">
              <USelect
                v-model="gen.kind"
                :items="[{ label: 'Mock', value: 'mock' }, { label: 'Predicted', value: 'predicted' }]"
                class="w-full"
              />
            </UFormField>
            <UFormField label="When complete">
              <USwitch
                v-model="gen.publish"
                label="Publish"
                class="pt-1.5"
              />
            </UFormField>
          </div>
        </template>
        <template #footer>
          <div class="flex w-full justify-end gap-2">
            <UButton
              label="Cancel"
              color="neutral"
              variant="ghost"
              @click="gen.open = false"
            />
            <UButton
              :label="`Generate ${gen.count}`"
              :loading="gen.sending"
              :disabled="!gen.title.trim()"
              data-testid="gen-start"
              @click="startGenerate"
            />
          </div>
        </template>
      </UModal>

      <UModal
        v-model:open="aiq.open"
        title="Write questions with AI"
        description="The AI model in use (admin → AI) writes new questions for a topic. They are checked and saved as drafts for you to review and publish."
        :ui="{ content: 'sm:max-w-2xl' }"
      >
        <template #body>
          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              label="Topic"
              required
              class="sm:col-span-2"
            >
              <USelectMenu
                v-model="aiq.topicId"
                :items="topicItems"
                value-key="value"
                placeholder="Choose a topic"
                class="w-full"
                data-testid="ai-topic"
              />
            </UFormField>
            <UFormField label="Type">
              <USelect
                v-model="aiq.type"
                :items="[{ label: 'Single choice', value: 'single' }, { label: 'Several choices', value: 'multi' }, { label: 'Number answer', value: 'number' }]"
                class="w-full"
              />
            </UFormField>
            <UFormField label="How many">
              <UInputNumber
                v-model="aiq.count"
                :min="1"
                :max="50"
                class="w-full"
              />
            </UFormField>
            <UFormField :label="`Difficulty: ${aiq.difficulty}`">
              <USlider
                v-model="aiq.difficulty"
                :min="1"
                :max="5"
                class="pt-2.5"
              />
            </UFormField>
            <UFormField label="Language">
              <USelect
                v-model="aiq.lang"
                :items="[{ label: 'Uzbek', value: 'uz' }, { label: 'Russian', value: 'ru' }, { label: 'English', value: 'en' }]"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Exams"
              class="sm:col-span-2"
            >
              <USelectMenu
                v-model="aiq.exams"
                :items="[{ label: 'Prezident maktablari', value: 'pm' }, { label: 'Al-Xorazmiy', value: 'ax' }, { label: 'Mirzo Ulug‘bek', value: 'mu' }]"
                value-key="value"
                multiple
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Notes for the AI"
              hint="Optional"
              class="sm:col-span-2"
            >
              <UTextarea
                v-model="aiq.instructions"
                :rows="2"
                placeholder="e.g. word problems about shopping, numbers up to 1000"
                class="w-full"
              />
            </UFormField>
          </div>
        </template>
        <template #footer>
          <div class="flex w-full justify-end gap-2">
            <UButton
              label="Cancel"
              color="neutral"
              variant="ghost"
              @click="aiq.open = false"
            />
            <UButton
              :label="`Write ${aiq.count}`"
              icon="i-lucide-sparkles"
              :loading="aiq.sending"
              :disabled="!aiq.topicId || aiq.topicId < 0 || !aiq.exams.length"
              data-testid="ai-start"
              @click="startAi"
            />
          </div>
        </template>
      </UModal>

      <UModal
        v-model:open="imp.open"
        title="Import questions"
        description="A JSON list of questions in the admin API's shape; `topic` may be a topic slug. Bad items are listed and skipped."
        :ui="{ content: 'sm:max-w-2xl' }"
      >
        <template #body>
          <div class="space-y-4">
            <div class="flex flex-wrap items-center gap-3">
              <UButton
                label="Choose JSON file"
                icon="i-lucide-file-up"
                color="neutral"
                variant="outline"
                @click="($refs.importInput as HTMLInputElement).click()"
              />
              <input
                ref="importInput"
                type="file"
                accept="application/json,.json"
                class="sr-only"
                data-testid="import-input"
                @change="readImport(($event.target as HTMLInputElement).files?.[0])"
              >
              <span
                v-if="imp.items"
                class="text-sm text-highlighted"
              >{{ imp.fileName }} · {{ imp.items.length }} questions</span>
              <USelect
                v-model="imp.status"
                :items="[{ label: 'As drafts', value: 'draft' }, { label: 'Published', value: 'published' }]"
                class="ms-auto w-36"
              />
            </div>
            <UAlert
              v-if="imp.error"
              :title="imp.error"
              color="error"
              variant="subtle"
            />
            <details class="text-sm">
              <summary class="cursor-pointer text-muted">
                Example
              </summary>
              <pre class="mt-2 overflow-auto rounded-lg bg-elevated p-3 text-xs">{{ sample }}</pre>
            </details>
          </div>
        </template>
        <template #footer>
          <div class="flex w-full justify-end gap-2">
            <UButton
              label="Cancel"
              color="neutral"
              variant="ghost"
              @click="imp.open = false"
            />
            <UButton
              label="Import"
              :loading="imp.sending"
              :disabled="!imp.items"
              data-testid="import-start"
              @click="startImport"
            />
          </div>
        </template>
      </UModal>
    </template>
  </UDashboardPanel>
</template>
