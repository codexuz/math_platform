<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import AiQuestions from '~/components/builder/AiQuestions.vue'
import QuestionModal from '~/components/builder/QuestionModal.vue'

/**
 * One mock test on a page of its own, laid out as a test of the path is: its name, level and time
 * limit, then its questions. "Results" shows how learners did, "Preview" plays it on a phone.
 */
definePageMeta({ layout: 'admin', middleware: 'admin' })
const route = useRoute()
const id = Number(route.params.id)
const { data, error, refresh } = await useFetch<MockData>(`/api/admin/mocks/${id}`, { key: `builder-mock-${id}`, getCachedData: freshData })
if (error.value || !data.value) throw createError({ statusCode: 404, statusMessage: 'Mock test not found', fatal: true })
const mock = computed(() => data.value!.mock)
const course = computed(() => data.value!.course)
const level = computed(() => data.value!.levels.find(l => l.id === mock.value.levelId)!)
const levelUrl = computed(() => ({ path: `/admin/courses/${course.value.id}`, query: { level: mock.value.levelId, view: 'mocks' } }))
useSeoMeta({ title: () => `${mock.value.title.uz} · Courses`, robots: 'noindex' })
const { ok, fail } = useAdminToast()
const attempt = useTry()
const confirm = useConfirm()
const overlay = useOverlay()

// ---------- Saving: one thing at a time ----------
const saving = ref(false)
/** Sends a change; what is not named stays as it is. Says so when the test had to be hidden. */
async function send(path: string, method: 'PUT' | 'POST' | 'DELETE', body?: Record<string, unknown>, done?: string): Promise<boolean> {
  saving.value = true
  const live = mock.value.status === 'published'
  const r = await attempt(() => $fetch<{ status?: 'draft' | 'published', gap?: string | null }>(path, { method, body }))
  if (r) {
    await refresh()
    if (live && r.status === 'draft' && body?.status !== 'draft') fail({ data: { statusMessage: `The test is hidden from learners again. ${r.gap}` } })
    else if (done) ok(done)
  }
  saving.value = false
  return !!r
}
const save = (body: Record<string, unknown>, done?: string) => send(`/api/admin/mocks/${id}`, 'PUT', body, done)
const shown = computed(() => mock.value.status === 'published')
const ids = computed(() => mock.value.questionIds)
const gap = computed(() => mockGap(ids.value.length))
const toggle = () => save({ status: shown.value ? 'draft' : 'published' }, shown.value ? 'Hidden from learners' : course.value.status === 'published' ? 'Learners see it now' : 'Learners will see it once the course is published')

// ---------- Settings ----------
const settingsOf = (m: MockData['mock']) => ({ title: loc3(m.title), summary: loc3(m.summary), levelId: m.levelId, minutes: m.minutes as number | null, premium: m.premium })
const form = ref(settingsOf(mock.value))
const settingsChanged = computed(() => JSON.stringify(form.value) !== JSON.stringify(settingsOf(mock.value)))
watch(mock, (now, before) => {
  // Someone else's change shows unless this form has one of its own.
  if (JSON.stringify(form.value) === JSON.stringify(settingsOf(before))) form.value = settingsOf(now)
})
const saveSettings = () => save({ title: locOut(form.value.title), summary: locOpt(form.value.summary), levelId: form.value.levelId, minutes: form.value.minutes ?? undefined, premium: form.value.premium }, 'Saved')
const levelItems = computed(() => data.value!.levels.map(l => ({ label: l.title.uz, value: l.id })))
const warn = (e: BeforeUnloadEvent) => { if (settingsChanged.value) e.preventDefault() }
onMounted(() => window.addEventListener('beforeunload', warn))
onBeforeUnmount(() => window.removeEventListener('beforeunload', warn))
onBeforeRouteLeave(async (to) => {
  if (!settingsChanged.value || to.path === route.path) return true
  return confirm({ title: 'Leave without saving?', text: 'What you changed and did not save is lost.', action: 'Leave', run: async () => {} })
})

// ---------- Questions ----------
/** Options such as "True" are written in the language taught when it is one of the site's own. */
const own = (['uz', 'ru', 'en'] as const).find(l => l === course.value.subject)
const openQuestion = (q?: number) => overlay.create(QuestionModal).open({
  id: q, mock: true, lang: own, room: MOCK_QUESTIONS_MAX - ids.value.length,
  keep: body => (q ? send(`/api/admin/mock-questions/${q}`, 'PUT', { ...body }) : send(`/api/admin/mocks/${id}/questions`, 'POST', { questions: [body] }))
}).result
async function askAi() {
  const n = await overlay.create(AiQuestions).open({ at: `/api/admin/mocks/${id}`, help: 'Leave it empty to cover the whole level, or paste a text for the questions to be about.', ready: data.value!.ai, room: MOCK_QUESTIONS_MAX - ids.value.length }).result
  if (n) await refresh()
}

// ---------- Views ----------
const VIEWS = [{ label: 'Questions', value: 'edit', icon: 'i-lucide-list-checks' }, { label: 'Results', value: 'results', icon: 'i-lucide-chart-column' }]
const view = computed({ get: () => (['results', 'preview'].includes(String(route.query.view)) ? String(route.query.view) : 'edit'), set: (v) => { navigateTo({ query: { view: v === 'edit' ? undefined : v } }, { replace: true }) } })
const preview = computed(() => view.value === 'preview')
const part = ref<string | null>(null)
const phone = useTemplateRef('phone')
function play(p: string | null) {
  part.value = p
  phone.value?.open(p)
}
const parts = computed(() => [
  { id: null, icon: 'i-lucide-play', label: 'From the start', hint: '' },
  ...ids.value.flatMap((q, i) => (data.value!.questions[q] ? [{ id: `question-${q}`, icon: TYPE_ICONS[data.value!.questions[q]!.type], label: oneLine(data.value!.questions[q]!.stem), hint: `Question ${i + 1}` }] : []))
])

// ---------- The rest ----------
async function copy() {
  const r = await attempt(() => $fetch<{ id: number }>(`/api/admin/mocks/${id}/copy`, { method: 'POST' }))
  if (!r) return
  ok('Copied. This is the copy.')
  await navigateTo(`/admin/mocks/${r.id}`)
}
const menu = computed((): DropdownMenuItem[][] => [
  [{ label: 'Copy', icon: 'i-lucide-copy', onSelect: () => { copy() } }],
  [{ label: 'Delete', icon: 'i-lucide-trash-2', color: 'error', onSelect: async () => {
    if (!(await confirm({ title: 'Delete this mock test?', text: `“${mock.value.title.uz}” is deleted for good. Learners’ results in it go too.`, action: 'Delete', run: () => $fetch(`/api/admin/mocks/${id}`, { method: 'DELETE' }) }))) return
    form.value = settingsOf(mock.value)
    await navigateTo(levelUrl.value)
  } }]
])
</script>

<template>
  <UDashboardPanel id="mock">
    <template #header>
      <UDashboardNavbar
        :title="mock.title.uz"
        :ui="{ root: 'gap-2', left: 'min-w-0 flex-1', title: 'min-w-0 truncate' }"
      >
        <template #leading>
          <UDashboardSidebarCollapse />
          <UButton
            icon="i-lucide-arrow-left"
            color="neutral"
            variant="ghost"
            :to="levelUrl"
            aria-label="Back to the course"
          />
        </template>
        <template #right>
          <UButton
            :icon="preview ? 'i-lucide-pencil' : 'i-lucide-smartphone'"
            :label="preview ? 'Edit' : 'Preview'"
            color="neutral"
            variant="outline"
            :ui="{ label: 'max-sm:hidden' }"
            :aria-label="preview ? 'Edit' : 'Preview'"
            data-testid="preview-toggle"
            @click="view = preview ? 'edit' : 'preview'"
          />
          <UButton
            :icon="shown ? 'i-lucide-eye-off' : 'i-lucide-eye'"
            :label="shown ? 'Hide' : 'Show to learners'"
            :aria-label="shown ? 'Hide from learners' : 'Show to learners'"
            :color="shown ? 'neutral' : 'success'"
            :variant="shown ? 'outline' : 'solid'"
            :ui="{ label: 'max-sm:hidden' }"
            :disabled="(!shown && !!gap) || saving"
            :title="!shown && gap ? gap : undefined"
            data-testid="show-mock"
            @click="toggle"
          />
          <UDropdownMenu
            :items="menu"
            :content="{ align: 'end' }"
          >
            <UButton
              icon="i-lucide-ellipsis-vertical"
              color="neutral"
              variant="outline"
              aria-label="More"
              data-testid="mock-menu"
            />
          </UDropdownMenu>
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div
        class="mx-auto w-full space-y-5"
        :class="preview ? 'max-w-5xl' : 'max-w-3xl'"
      >
        <nav
          class="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-muted"
          aria-label="Place in the course"
        >
          <NuxtLink
            :to="levelUrl"
            class="hover:text-highlighted hover:underline"
          >{{ course.title.uz }}</NuxtLink>
          <UIcon
            name="i-lucide-chevron-right"
            class="size-4"
          />
          <NuxtLink
            :to="levelUrl"
            class="hover:text-highlighted hover:underline"
          >{{ level.title.uz }}</NuxtLink>
          <UBadge
            label="Mock test"
            color="primary"
            variant="subtle"
            class="ms-1.5"
          />
          <UBadge
            :label="shown ? 'Shown' : 'Hidden'"
            :icon="shown ? 'i-lucide-eye' : 'i-lucide-eye-off'"
            :color="shown ? 'success' : 'neutral'"
            variant="subtle"
            class="ms-1.5"
            data-testid="mock-status"
          />
        </nav>

        <div
          v-if="preview"
          class="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]"
          data-testid="preview"
        >
          <div class="space-y-3">
            <p class="text-sm text-muted">
              {{ settingsChanged ? 'This is the saved test: changes you have not saved yet are not in it.' : 'Play it as a learner does. Nothing is counted.' }}
            </p>
            <ul class="divide-y divide-default overflow-hidden rounded-2xl border border-default bg-default">
              <li
                v-for="p in parts"
                :key="p.id ?? 'start'"
              >
                <button
                  type="button"
                  class="flex min-h-12 w-full items-center gap-3 px-4 py-2 text-start text-sm hover:bg-elevated/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                  :class="part === p.id ? 'bg-primary/8' : ''"
                  :aria-pressed="part === p.id"
                  :data-testid="`part-${p.id ?? 'start'}`"
                  @click="play(p.id)"
                >
                  <UIcon
                    :name="p.icon"
                    class="size-5 shrink-0 text-primary"
                  />
                  <MathText
                    :text="p.label"
                    inline
                    class="min-w-0 flex-1 truncate font-medium text-highlighted"
                  />
                  <span class="shrink-0 text-xs text-muted">{{ p.hint }}</span>
                </button>
              </li>
            </ul>
          </div>
          <BuilderPhone
            ref="phone"
            :lesson-id="id"
            mock
            :part="part"
            class="lg:sticky lg:top-0"
          />
        </div>

        <template v-else>
          <UTabs
            v-model="view"
            :items="VIEWS"
            :content="false"
            variant="link"
            data-testid="mock-view"
          />
          <BuilderMockResults
            v-if="view === 'results'"
            :mock-id="id"
            @open="q => openQuestion(q)"
          />
          <template v-else>
            <div
              v-if="gap"
              class="flex items-start gap-2.5 rounded-2xl border border-warning/40 bg-warning/10 px-4 py-3 text-sm font-medium text-highlighted"
              data-testid="mock-gap"
            >
              <UIcon
                name="i-lucide-circle-dashed"
                class="mt-px size-5 shrink-0 text-warning"
              />{{ gap }} Until then learners cannot see it.
            </div>

            <section class="space-y-5 rounded-2xl border border-default bg-default p-4 sm:p-5">
              <BuilderLocField
                v-model="form.title"
                label="Name"
                required
                :maxlength="160"
                testid="mock-title"
              />
              <BuilderLocField
                v-model="form.summary"
                label="What it covers"
                hint="One sentence for learners. AI writes by it too."
                multiline
                :maxlength="600"
                testid="mock-summary"
              />
              <div class="flex flex-wrap items-end gap-x-8 gap-y-4">
                <UFormField label="Time limit">
                  <UInputNumber
                    v-model="form.minutes"
                    :min="1"
                    :max="MOCK_MINUTES_MAX"
                    :format-options="{ style: 'unit', unit: 'minute', unitDisplay: 'long' }"
                    locale="en"
                    class="w-44"
                    data-testid="mock-minutes"
                  />
                </UFormField>
                <UFormField
                  v-if="levelItems.length > 1"
                  label="Level"
                >
                  <USelect
                    v-model="form.levelId"
                    :items="levelItems"
                    class="w-52"
                    data-testid="mock-level"
                  />
                </UFormField>
              </div>
              <USwitch
                v-model="form.premium"
                label="Premium test"
                description="Only learners with a subscription can open it."
              />
              <div
                v-if="settingsChanged"
                class="flex justify-end gap-2 border-t border-default pt-3"
              >
                <UButton
                  label="Undo"
                  color="neutral"
                  variant="ghost"
                  @click="form = settingsOf(mock)"
                />
                <UButton
                  label="Save"
                  :loading="saving"
                  :disabled="!form.title.uz.trim()"
                  data-testid="settings-save"
                  @click="saveSettings"
                />
              </div>
            </section>

            <div class="pt-3">
              <h2 class="text-lg font-bold text-highlighted">
                Questions
              </h2>
              <p class="text-sm text-muted">
                Asked in this order. Answers show when the test is finished.
              </p>
            </div>
            <section class="rounded-2xl border border-default bg-default">
              <BuilderQuestionList
                :ids="ids"
                :questions="data!.questions"
                :reports="{}"
                :locked="saving"
                :max="MOCK_QUESTIONS_MAX"
                @open="q => openQuestion(q)"
                @order="list => save({ questions: list })"
                @drop="q => send(`/api/admin/mock-questions/${q}`, 'DELETE')"
                @ai="askAi"
              />
            </section>
          </template>
        </template>
      </div>
    </template>
  </UDashboardPanel>
</template>
