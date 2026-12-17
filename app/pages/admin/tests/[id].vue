<script setup lang="ts">
import { refDebounced } from '@vueuse/core'

definePageMeta({ layout: 'admin', middleware: 'admin' })
const route = useRoute()
const isNew = route.params.id === 'new'
const id = isNew ? null : Number(route.params.id)
useSeoMeta({ title: isNew ? 'New test · Admin' : 'Test · Admin', robots: 'noindex' })
const { ok, fail } = useAdminToast()

interface Summary { id: number, type: QuestionType, difficulty: number, status: string, topic: string, stem: string }
interface Template { key: string, timeMin: number, sections: TemplateSection[], scale: TemplateScale }
const form = reactive({ exam: 'pm-screen', title: '', kind: 'mock' as 'mock' | 'predicted', status: 'draft' as 'draft' | 'published', position: 0 })
const ids = ref<number[]>([])
const known = ref(new Map<number, Summary>())
const template = ref<Template | null>(null)

if (isNew) {
  const { data } = await useFetch<Template[]>('/api/admin/templates')
  template.value = data.value?.find(t => t.key === 'pm-screen') ?? null
} else {
  const { data, error } = await useFetch<typeof form & { questionIds: number[], template: Template, questions: Summary[] }>(`/api/admin/tests/${id}`)
  if (error.value || !data.value) throw createError({ statusCode: 404, statusMessage: 'Test not found', fatal: true })
  Object.assign(form, { exam: data.value.exam, title: data.value.title, kind: data.value.kind, status: data.value.status, position: data.value.position })
  ids.value = [...data.value.questionIds]
  template.value = data.value.template
  for (const q of data.value.questions) known.value.set(q.id, q)
}
const length = computed(() => (template.value ? templateLength(template.value.sections) : 0))
watch(length, (n) => {
  if (ids.value.length < n) ids.value = [...ids.value, ...Array(n - ids.value.length).fill(0)]
}, { immediate: true })

const rows = computed(() => Array.from({ length: length.value }, (_, i) => {
  const section = template.value ? sectionAt(template.value.sections, i + 1) : undefined
  const q = known.value.get(ids.value[i] ?? 0)
  const issue = !q ? null : section && q.type !== section.type ? `Needs ${TYPE_LABELS[section.type]}` : q.status !== 'published' ? 'Draft question' : null
  return { n: i + 1, section, q, issue }
}))
const filled = computed(() => ids.value.filter(Boolean).length)
const issues = computed(() => rows.value.filter(r => r.issue).length)

// Picker
const pickAt = ref<number | null>(null)
const search = ref('')
const searchQ = refDebounced(search, 300)
const pickType = computed(() => (pickAt.value === null ? undefined : rows.value[pickAt.value]?.section?.type))
const { data: pool, status: poolStatus } = useFetch<{ items: (Summary & { topicId: number })[] }>('/api/admin/questions', {
  query: computed(() => ({ type: pickType.value, status: 'published', q: searchQ.value || undefined, pageSize: 30 })),
  immediate: false,
  watch: [pickType, searchQ]
})
function choose(q: Summary) {
  if (pickAt.value === null) return
  const dup = ids.value.indexOf(q.id)
  if (dup !== -1 && dup !== pickAt.value) return fail({ data: { statusMessage: `Already at position ${dup + 1}.` } })
  known.value.set(q.id, q)
  ids.value[pickAt.value] = q.id
  pickAt.value = null
}

const filling = ref(false)
async function autofill() {
  filling.value = true
  try {
    const r = await $fetch<{ questionIds: number[], questions: Summary[] }>('/api/admin/tests/autofill', { method: 'POST', body: { exam: form.exam, keep: ids.value } })
    for (const q of r.questions) known.value.set(q.id, q)
    ids.value = r.questionIds
    ok(`Filled ${r.questionIds.filter(Boolean).length} of ${length.value} positions`)
  } catch (e) {
    fail(e)
  } finally {
    filling.value = false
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
const plain = (s: string) => s.replace(/\$([^$]*)\$/g, '$1')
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
          <UButton
            label="Auto-fill empty positions"
            icon="i-lucide-wand-sparkles"
            size="sm"
            variant="soft"
            class="ms-auto"
            :loading="filling"
            data-testid="autofill"
            @click="autofill"
          />
        </div>
      </UDashboardToolbar>
    </template>

    <template #body>
      <UCard>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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

      <UCard
        v-for="s in template?.sections ?? []"
        :key="s.from"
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
          </div>
        </template>
        <div class="divide-y divide-default">
          <div
            v-for="r in rows.slice(s.from - 1, s.to)"
            :key="r.n"
            class="flex items-center gap-3 px-4 py-2 sm:px-6"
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
              <p class="truncate text-sm text-highlighted">
                {{ plain(r.q.stem) }}
              </p>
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
            <UButton
              :icon="r.q ? 'i-lucide-replace' : 'i-lucide-plus'"
              size="xs"
              color="neutral"
              variant="ghost"
              :aria-label="r.q ? 'Replace' : 'Choose'"
              @click="pickAt = r.n - 1; search = ''"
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

      <USlideover
        :open="pickAt !== null"
        :title="pickAt !== null ? `Position ${pickAt + 1} · ${pickType ? TYPE_LABELS[pickType] : ''}` : ''"
        description="Published questions of the type this position needs."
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
            <UProgress
              v-if="poolStatus === 'pending'"
              size="xs"
            />
            <UButton
              v-for="q in pool?.items ?? []"
              :key="q.id"
              color="neutral"
              :variant="ids.includes(q.id) ? 'soft' : 'outline'"
              block
              class="flex-col items-start gap-0.5 text-start"
              :disabled="ids.includes(q.id) && ids.indexOf(q.id) !== pickAt"
              @click="choose(q)"
            >
              <span class="line-clamp-2 w-full text-sm">{{ plain(q.stem) }}</span>
              <span class="text-xs text-muted">#{{ q.id }} · {{ q.topic }} · difficulty {{ q.difficulty }}{{ ids.includes(q.id) ? ` · at ${ids.indexOf(q.id) + 1}` : '' }}</span>
            </UButton>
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
