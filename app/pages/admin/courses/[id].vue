<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import AiCourse from '~/components/builder/AiCourse.vue'
import CopyCourse from '~/components/builder/CopyCourse.vue'
import CourseModal from '~/components/builder/CourseModal.vue'
import NameModal from '~/components/builder/NameModal.vue'
import PublishModal from '~/components/builder/PublishModal.vue'
import TranslateCourse from '~/components/builder/TranslateCourse.vue'
import WordsImport from '~/components/builder/WordsImport.vue'

/**
 * A course in one column, in the order learners walk it: its units as cards, their lessons,
 * reviews and tests as rows, the chest at the end. A row opens the lesson on a page of its own;
 * everything else happens in small windows, from the ⋯ menus and the arrows.
 */
definePageMeta({ layout: 'admin', middleware: 'admin' })
const route = useRoute()
const id = Number(route.params.id)
const { data, error, refresh } = await useFetch<BuilderData>(`/api/admin/courses/${id}`, { key: `builder-${id}`, deep: true, getCachedData: freshData })
if (error.value || !data.value) throw createError({ statusCode: 404, statusMessage: 'Course not found', fatal: true })
const course = computed(() => data.value!.course)
useSeoMeta({ title: () => `${course.value.title.uz} · Courses`, robots: 'noindex' })
const { ok, fail } = useAdminToast()
const confirm = useConfirm()
const overlay = useOverlay()
const { job, follow } = useWriting(refresh)
onMounted(() => follow(data.value!.job))
const writing = (stepId: number) => !!job.value?.steps.includes(stepId)

// ---------- What is shown: kept in the address ----------
const view = computed({ get: () => (['mocks', 'results'].includes(String(route.query.view)) ? String(route.query.view) : 'content'), set: (v) => { navigateTo({ query: { ...route.query, view: v === 'content' ? undefined : v } }, { replace: true }) } })
const VIEWS = [{ label: 'Content', value: 'content', icon: 'i-lucide-layers' }, { label: 'Mock tests', value: 'mocks', icon: 'i-lucide-timer' }, { label: 'Results', value: 'results', icon: 'i-lucide-chart-column' }]
const units = computed(() => data.value!.units)
const mocks = computed(() => data.value!.mocks)
const stepsOf = (unitId: number) => data.value!.steps.filter(s => s.unitId === unitId)
const gapOf = (s: BuilderStep) => stepGap(s, stepsOf(s.unitId))
const steps = computed(() => data.value!.steps)
const empty = computed(() => steps.value.filter(s => gapOf(s)).length)
const live = computed(() => steps.value.filter(s => s.status === 'published').length)
const ready = (list: BuilderStep[]) => list.filter(s => s.status === 'draft' && !gapOf(s))

/** Runs a change; a failure says why. The page then shows what the server has. */
const busy = ref(false)
async function act(run: () => Promise<unknown>, done?: string) {
  busy.value = true
  try {
    await run()
    if (done) ok(done)
  } catch (e) {
    fail(e)
  } finally {
    await refresh()
    busy.value = false
  }
}

// ---------- Order ----------
const saveOrder = () => act(() => $fetch(`/api/admin/courses/${id}/order`, { method: 'PUT', body: { units: units.value.map(u => ({ id: u.id, steps: stepsOf(u.id).map(s => s.id) })) } }))
function move(what: 'units' | 'steps', siblings: { id: number }[], rowId: number, d: -1 | 1) {
  const before = neighbour(siblings, rowId, d)
  if (before === undefined) return
  const d0 = data.value!
  if (what === 'units') d0.units = placeIn(d0.units, rowId, before, {})
  else d0.steps = placeIn(d0.steps, rowId, before, {})
  return saveOrder()
}
function moveStepTo(s: BuilderStep, unitId: number) {
  data.value!.steps = placeIn(steps.value, s.id, null, { unitId })
  return saveOrder()
}

// ---------- Windows ----------
const names = overlay.create(NameModal)
const window = { courseId: id, subject: course.value.subject }
async function addUnit() {
  if (await names.open({ ...window, type: 'unit' }).result) await refresh()
}
/** A lesson is named and opens on its page, to be written there. A review writes itself. */
async function addStep(unitId: number, kind: StepKind) {
  const n = await names.open({ ...window, type: 'step', unitId, kind }).result
  if (!n) return
  if (kind === 'review') return refresh()
  await navigateTo(`/admin/lessons/${n}`)
}
/** A mock test is named and opens on its page, to be written there. */
async function addMock() {
  const n = await names.open({ ...window, type: 'mock' }).result
  if (n) await navigateTo(`/admin/mocks/${n}`)
}
async function editUnit(unit: BuilderUnit) {
  if (await names.open({ ...window, type: 'unit', unit }).result) await refresh()
}
async function editCourse() {
  if (await overlay.create(CourseModal).open({ course: course.value, fixed: steps.value.length > 0 }).result) await refresh()
}
async function publish() {
  const hidden = ready(steps.value).length
  if (await overlay.create(PublishModal).open({ courseId: id, title: course.value.title.uz, premium: course.value.premium, live: live.value, ready: hidden, unready: steps.value.length - live.value - hidden }).result) await refresh()
}
const ai = overlay.create(AiCourse)
async function generate() {
  const r = await ai.open({ courseId: id, subject: course.value.subject, ready: data.value!.ai }).result
  if (!r) return
  await refresh()
  follow(data.value!.job)
  await nextTick()
  document.getElementById(`unit-${r.unitId}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' })
}
onMounted(() => {
  if (route.query.ai !== '1') return
  navigateTo({ query: { ...route.query, ai: undefined } }, { replace: true })
  generate()
})

// ---------- Deleting ----------
const LOST = 'Learners’ progress in it goes too.'
async function remove(path: string, title: string, text: string, action: string, count?: { steps: number }) {
  if (await confirm({ title, text: `${text} ${LOST}`, action, run: () => $fetch(path, { method: 'DELETE', query: count ?? {} }) })) await refresh()
}
/** " with 12 lessons and 2 mock tests" */
const withSteps = (n: number, tests = 0) => {
  const what = [...(n ? [plural(n, 'lesson')] : []), ...(tests ? [plural(tests, 'mock test')] : [])]
  return what.length ? ` with ${what.join(' and ')}` : ''
}
async function removeCourse() {
  if (await confirm({ title: 'Delete this course?', text: `“${course.value.title.uz}” is deleted for good${withSteps(steps.value.length, data.value!.mocks.length)}. ${LOST} Save a backup first if you may need it.`, action: 'Delete course', run: () => $fetch(`/api/admin/courses/${id}`, { method: 'DELETE' }) })) await navigateTo('/admin/courses')
}

// ---------- Menus ----------
const setStatus = (status: BuilderCourse['status']) => $fetch(`/api/admin/courses/${id}/status`, { method: 'PUT', body: { status } })
async function copyCourse() {
  const made = await overlay.create(CopyCourse).open({ courseId: id, title: course.value.title }).result
  if (made) await navigateTo(`/admin/courses/${made}`)
}
async function translate() {
  await overlay.create(TranslateCourse).open({ courseId: id }).result
  await refresh()
}
const wordFiles = overlay.create(WordsImport)
async function importWords() {
  const { subject } = course.value
  if (isTaughtLang(subject) && await wordFiles.open({ courseId: id, lang: subject }).result) await refresh()
}
async function exportWords(as: WordFile) {
  const { subject } = course.value
  try {
    const out = await $fetch<CourseWords>(`/api/admin/courses/${id}/words`)
    if (!isTaughtLang(subject) || !out.lessons.some(l => l.words.length)) return fail({ data: { statusMessage: 'This course has no words yet.' } })
    await saveWordFile(as, `${out.slug}-words`, out.title, out.lessons, subject)
  } catch (e) {
    fail(e)
  }
}
const courseMenu = computed((): DropdownMenuItem[][] => [
  [
    { label: 'Edit course', icon: 'i-lucide-pencil', onSelect: () => { editCourse() } },
    { label: 'Copy course', icon: 'i-lucide-copy', onSelect: () => { copyCourse() } },
    { label: 'Translate with AI', icon: 'i-lucide-languages', onSelect: () => { translate() } },
    { label: 'Save a backup', icon: 'i-lucide-download', onSelect: () => { location.assign(`/api/admin/courses/${id}/backup`) } }
  ],
  ...(isTaughtLang(course.value.subject)
    ? [[
        { label: 'Import vocabulary', icon: 'i-lucide-file-input', onSelect: () => { importWords() } },
        { label: 'Export vocabulary', icon: 'i-lucide-file-output', children: WORD_FILES.map(f => ({ label: WORD_FILE_NAMES[f], onSelect: () => { exportWords(f) } })) }
      ]]
    : []),
  ...(course.value.status === 'published'
    ? [[
        { label: 'Open as a learner', icon: 'i-lucide-eye', to: '/app', target: '_blank' },
        { label: 'Back to draft', icon: 'i-lucide-undo-2', onSelect: () => { act(() => setStatus('draft'), 'The course is a draft again: learners no longer see it') } }
      ]]
    : []),
  [
    course.value.status === 'archived'
      ? { label: 'Take out of the archive', icon: 'i-lucide-archive-restore', onSelect: () => { act(() => setStatus('draft'), 'A draft again') } }
      : { label: 'Archive', icon: 'i-lucide-archive', onSelect: () => { act(() => setStatus('archived'), 'Archived: learners no longer see it') } },
    { label: 'Delete', icon: 'i-lucide-trash-2', color: 'error' as const, onSelect: () => { removeCourse() } }
  ]
])
const hideUnit = (u: BuilderUnit) => act(() => $fetch(`/api/admin/units/${u.id}`, { method: 'PUT', body: { title: locOut(loc3(u.title)), emoji: u.emoji, chestCoins: u.chestCoins, hidden: !u.hidden } }), u.hidden ? 'Learners see the unit now' : 'The unit is hidden with everything in it')
const unitMenu = (u: BuilderUnit): DropdownMenuItem[][] => {
  const own = stepsOf(u.id)
  const can = ready(own)
  return [
    [
      { label: 'Edit unit and chest', icon: 'i-lucide-pencil', onSelect: () => { editUnit(u) } },
      { label: u.hidden ? 'Show the unit' : 'Hide the unit', icon: u.hidden ? 'i-lucide-eye' : 'i-lucide-eye-off', onSelect: () => { hideUnit(u) } },
      ...(can.length ? [{ label: can.length === 1 ? 'Show the hidden lesson' : `Show ${can.length} hidden lessons`, icon: 'i-lucide-eye', onSelect: () => { act(() => $fetch(`/api/admin/units/${u.id}/publish`, { method: 'POST' }), 'Learners see them now') } }] : [])
    ],
    [{ label: 'Delete unit', icon: 'i-lucide-trash-2', color: 'error', onSelect: () => { remove(`/api/admin/units/${u.id}`, 'Delete this unit?', `“${u.title.uz}” is deleted for good${withSteps(own.length)}.`, 'Delete unit', { steps: own.length }) } }]
  ]
}
const stepMenu = (s: BuilderStep): DropdownMenuItem[][] => {
  const others = data.value!.units.filter(u => u.id !== s.unitId)
  const shownNow = s.status === 'published'
  return [
    [
      { label: shownNow ? 'Hide from learners' : 'Show to learners', icon: shownNow ? 'i-lucide-eye-off' : 'i-lucide-eye', disabled: !shownNow && !!gapOf(s), onSelect: () => { act(() => $fetch(`/api/admin/lessons/${s.id}`, { method: 'PUT', body: { status: shownNow ? 'draft' : 'published' } }), shownNow ? 'Hidden from learners' : 'Learners see it now') } },
      { label: 'Copy', icon: 'i-lucide-copy', onSelect: () => { act(() => $fetch(`/api/admin/lessons/${s.id}/copy`, { method: 'POST' }), 'Copied right below') } },
      ...(others.length ? [{ label: 'Move to unit', icon: 'i-lucide-corner-down-right', children: others.map(u => ({ label: [u.image ? '' : u.emoji, u.title.uz].filter(Boolean).join(' '), ...(u.image ? { avatar: { src: u.image, alt: '' } } : {}), onSelect: () => { moveStepTo(s, u.id) } })) }] : [])
    ],
    [{ label: 'Delete', icon: 'i-lucide-trash-2', color: 'error', onSelect: () => { remove(`/api/admin/lessons/${s.id}`, `Delete this ${STEP_NAMES[s.kind].toLowerCase()}?`, `“${s.title.uz}” is deleted for good.`, 'Delete') } }]
  ]
}

// ---------- Mock tests ----------
function moveMock(id0: number, d: -1 | 1) {
  const before = neighbour(mocks.value, id0, d)
  if (before === undefined) return
  data.value!.mocks = placeIn(data.value!.mocks, id0, before, {})
  return act(() => $fetch(`/api/admin/courses/${id}/mocks`, { method: 'PUT', body: { ids: mocks.value.map(m => m.id) } }))
}
const saveMock = (m: BuilderMock, body: Record<string, unknown>, done: string) => act(() => $fetch(`/api/admin/mocks/${m.id}`, { method: 'PUT', body }), done)
const mockMenu = (m: BuilderMock): DropdownMenuItem[][] => {
  const shownNow = m.status === 'published'
  return [
    [
      { label: shownNow ? 'Hide from learners' : 'Show to learners', icon: shownNow ? 'i-lucide-eye-off' : 'i-lucide-eye', disabled: !shownNow && !m.questions, onSelect: () => { saveMock(m, { status: shownNow ? 'draft' : 'published' }, shownNow ? 'Hidden from learners' : 'Learners see it now') } },
      { label: 'Copy', icon: 'i-lucide-copy', onSelect: () => { act(() => $fetch(`/api/admin/mocks/${m.id}/copy`, { method: 'POST' }), 'Copied right below') } }
    ],
    [{ label: 'Delete', icon: 'i-lucide-trash-2', color: 'error', onSelect: () => { remove(`/api/admin/mocks/${m.id}`, 'Delete this mock test?', `“${m.title.uz}” and its ${plural(m.questions, 'question')} are deleted for good.`, 'Delete') } }]
  ]
}

const KIND_ICON: Record<StepKind, string> = { lesson: 'i-lucide-circle-play', review: 'i-lucide-trophy', test: 'i-lucide-clipboard-check' }
const rowIcon = (s: BuilderStep) => (writing(s.id)
  ? { name: 'i-lucide-loader-circle', tone: 'animate-spin text-primary', title: 'AI is writing it' }
  : gapOf(s)
    ? { name: 'i-lucide-circle-dashed', tone: 'text-warning', title: gapOf(s)! }
    : s.status === 'draft'
      ? { name: 'i-lucide-eye-off', tone: 'text-dimmed', title: 'Hidden from learners' }
      : { name: KIND_ICON[s.kind], tone: 'text-primary', title: 'Learners see it' })
const ADD: { kind: StepKind, icon: string, label: string }[] = [
  { kind: 'lesson', icon: 'i-lucide-plus', label: 'Add lesson' }, { kind: 'review', icon: 'i-lucide-trophy', label: 'Review' }, { kind: 'test', icon: 'i-lucide-clipboard-check', label: 'Test' }
]
</script>

<template>
  <UDashboardPanel id="course">
    <template #header>
      <UDashboardNavbar
        :title="course.title.uz"
        :ui="{ root: 'gap-2', left: 'min-w-0 flex-1', title: 'min-w-0 truncate' }"
      >
        <template #leading>
          <UDashboardSidebarCollapse />
          <UButton
            icon="i-lucide-arrow-left"
            color="neutral"
            variant="ghost"
            to="/admin/courses"
            aria-label="All courses"
          />
        </template>
        <template #right>
          <UButton
            v-if="course.status === 'draft'"
            icon="i-lucide-send"
            label="Publish"
            color="success"
            :disabled="!live && !ready(steps).length"
            :title="live || ready(steps).length ? undefined : 'Write at least one lesson first'"
            data-testid="publish-course"
            @click="publish"
          />
          <UDropdownMenu
            :items="courseMenu"
            :content="{ align: 'end' }"
          >
            <UButton
              icon="i-lucide-ellipsis-vertical"
              color="neutral"
              variant="outline"
              aria-label="Course menu"
              data-testid="course-menu"
            />
          </UDropdownMenu>
        </template>
      </UDashboardNavbar>
    </template>
    <template #body>
      <div class="mx-auto w-full max-w-4xl space-y-5">
        <div class="flex flex-wrap items-center gap-x-2 gap-y-3">
          <UBadge
            :label="STATUS_NAMES[course.status]"
            :color="course.status === 'published' ? 'success' : 'neutral'"
            variant="subtle"
          />
          <UBadge
            :label="subjectLabel(course.subject)"
            icon="i-lucide-graduation-cap"
            color="neutral"
            variant="subtle"
          />
          <UBadge
            v-if="course.grade"
            :label="`Grade ${course.grade}`"
            color="neutral"
            variant="subtle"
          />
          <UBadge
            v-if="course.premium"
            label="Premium"
            color="warning"
            variant="subtle"
          />
          <UBadge
            v-if="!course.sequential"
            label="Any order"
            icon="i-lucide-shuffle"
            color="neutral"
            variant="subtle"
          />
          <UBadge
            v-if="course.lessonCoins || course.completionCoins"
            :label="[...(course.lessonCoins ? [`${course.lessonCoins} a lesson`] : []), ...(course.completionCoins ? [`${course.completionCoins} at the end`] : [])].join(', ')"
            icon="i-lucide-coins"
            color="neutral"
            variant="subtle"
          />
          <span class="text-sm text-muted">{{ plural(data!.units.length, 'unit') }}, {{ plural(steps.length, 'lesson') }}</span>
          <UBadge
            v-if="empty"
            :label="`${empty} empty`"
            icon="i-lucide-circle-dashed"
            color="warning"
            variant="subtle"
          />
          <div
            v-if="view === 'content'"
            class="flex gap-2 max-sm:w-full sm:ms-auto"
          >
            <UButton
              icon="i-lucide-sparkles"
              label="Generate with AI"
              color="neutral"
              variant="outline"
              class="max-sm:flex-1 max-sm:justify-center"
              data-testid="ai-course"
              @click="generate"
            />
            <UButton
              icon="i-lucide-plus"
              label="Add unit"
              color="neutral"
              variant="outline"
              class="max-sm:flex-1 max-sm:justify-center"
              data-testid="add-unit"
              @click="addUnit"
            />
          </div>
        </div>

        <UTabs
          v-model="view"
          :items="VIEWS"
          :content="false"
          variant="link"
          data-testid="course-view"
        />

        <BuilderReport
          v-if="view === 'results'"
          :course-id="id"
        />

        <BuilderMockList
          v-else-if="view === 'mocks'"
          :mocks="mocks"
          :busy="busy"
          :menu="mockMenu"
          @add="addMock"
          @move="moveMock"
        />

        <template v-else>
          <div
            v-if="job"
            class="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm"
            role="status"
            data-testid="ai-progress"
          >
            <UIcon
              name="i-lucide-sparkles"
              class="size-5 shrink-0 text-primary"
            />
            <span class="font-medium text-highlighted">AI is writing {{ plural(job.steps.length, 'lesson') }}. You can keep working or close the page.</span>
            <UProgress
              :model-value="Math.max(3, job.progress)"
              size="sm"
              class="min-w-32 flex-1"
            />
          </div>

          <section
            v-for="(u, i) in units"
            :id="`unit-${u.id}`"
            :key="u.id"
            class="scroll-mt-4 overflow-hidden rounded-2xl border border-default bg-default"
            :data-testid="`unit-${u.id}`"
          >
            <header class="flex items-center gap-1 border-b border-default py-2 ps-4 pe-2 sm:ps-5">
              <span class="w-5 shrink-0 text-sm text-muted tabular">{{ i + 1 }}</span>
              <WordPicture
                v-if="u.image || u.emoji"
                :image="u.image"
                :emoji="u.emoji"
                class="me-1.5"
                :class="u.image ? 'size-9' : 'text-xl'"
              />
              <h2
                class="min-w-0 flex-1 truncate font-semibold"
                :class="u.hidden ? 'text-muted' : 'text-highlighted'"
              >
                {{ u.title.uz }}
              </h2>
              <UBadge
                v-if="u.hidden"
                label="Hidden"
                icon="i-lucide-eye-off"
                color="neutral"
                variant="subtle"
              />
              <UButton
                icon="i-lucide-chevron-up"
                color="neutral"
                variant="ghost"
                size="sm"
                :disabled="i === 0 || busy"
                :aria-label="`Move ${u.title.uz} up`"
                data-testid="unit-up"
                @click="move('units', units, u.id, -1)"
              />
              <UButton
                icon="i-lucide-chevron-down"
                color="neutral"
                variant="ghost"
                size="sm"
                :disabled="i === units.length - 1 || busy"
                :aria-label="`Move ${u.title.uz} down`"
                data-testid="unit-down"
                @click="move('units', units, u.id, 1)"
              />
              <UDropdownMenu
                :items="unitMenu(u)"
                :content="{ align: 'end' }"
              >
                <UButton
                  icon="i-lucide-ellipsis"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  :aria-label="`Actions for ${u.title.uz}`"
                  data-testid="unit-menu"
                />
              </UDropdownMenu>
            </header>

            <ul class="divide-y divide-default">
              <li
                v-for="(s, k) in stepsOf(u.id)"
                :key="s.id"
                class="relative flex min-h-15 items-center gap-1 py-2 ps-4 pe-2 hover:bg-elevated/50 sm:ps-5"
                :data-testid="`step-${s.id}`"
              >
                <UIcon
                  :name="rowIcon(s).name"
                  class="me-2.5 size-5 shrink-0"
                  :class="rowIcon(s).tone"
                  :title="rowIcon(s).title"
                />
                <div class="min-w-0 flex-1">
                  <NuxtLink
                    :to="`/admin/lessons/${s.id}`"
                    class="block truncate text-sm font-medium text-highlighted before:absolute before:inset-0 focus-visible:outline-none focus-visible:before:outline-2 focus-visible:before:-outline-offset-2 focus-visible:before:outline-primary"
                  >{{ s.title.uz }}</NuxtLink>
                  <p class="truncate text-xs text-muted">
                    {{ writing(s.id) ? 'AI is writing it…' : [stepInside(s), ...stepDates(s)].join(', ') }}<template v-if="s.status === 'draft' && !writing(s.id)">
                      <span class="ms-2 font-medium text-toned">{{ gapOf(s) ? 'Empty' : 'Hidden' }}</span>
                    </template>
                  </p>
                </div>
                <NuxtLink
                  v-if="s.waiting"
                  :to="{ path: '/admin/courses', query: { tab: 'marking' } }"
                  class="relative z-10 rounded-md focus-visible:outline-2 focus-visible:outline-primary"
                  :aria-label="`${s.waiting} to check`"
                  title="Written work to check"
                ><UBadge
                  :label="String(s.waiting)"
                  icon="i-lucide-clipboard-check"
                  color="primary"
                  variant="subtle"
                /></NuxtLink>
                <NuxtLink
                  v-if="s.reports"
                  :to="{ path: '/admin/courses', query: { tab: 'reports', lesson: s.id } }"
                  class="relative z-10 rounded-md focus-visible:outline-2 focus-visible:outline-primary"
                  :aria-label="plural(s.reports, 'report')"
                  title="Reported mistakes"
                  :data-testid="`step-reports-${s.id}`"
                ><UBadge
                  :label="String(s.reports)"
                  icon="i-lucide-flag"
                  color="error"
                  variant="subtle"
                /></NuxtLink>
                <div class="relative z-10 flex shrink-0">
                  <UButton
                    icon="i-lucide-chevron-up"
                    color="neutral"
                    variant="ghost"
                    size="sm"
                    class="max-sm:hidden"
                    :disabled="k === 0 || busy"
                    :aria-label="`Move ${s.title.uz} up`"
                    data-testid="step-up"
                    @click="move('steps', stepsOf(u.id), s.id, -1)"
                  />
                  <UButton
                    icon="i-lucide-chevron-down"
                    color="neutral"
                    variant="ghost"
                    size="sm"
                    class="max-sm:hidden"
                    :disabled="k === stepsOf(u.id).length - 1 || busy"
                    :aria-label="`Move ${s.title.uz} down`"
                    data-testid="step-down"
                    @click="move('steps', stepsOf(u.id), s.id, 1)"
                  />
                  <UDropdownMenu
                    :items="stepMenu(s)"
                    :content="{ align: 'end' }"
                  >
                    <UButton
                      icon="i-lucide-ellipsis"
                      color="neutral"
                      variant="ghost"
                      size="sm"
                      :aria-label="`Actions for ${s.title.uz}`"
                      data-testid="step-menu"
                    />
                  </UDropdownMenu>
                </div>
              </li>
              <li
                v-if="stepsOf(u.id).length"
                class="relative flex min-h-12 items-center gap-2 ps-3 pe-4 hover:bg-elevated/50 sm:ps-4"
              >
                <PathChest
                  state="ready"
                  :size="28"
                />
                <button
                  type="button"
                  class="flex-1 text-start text-sm font-medium text-highlighted before:absolute before:inset-0 focus-visible:outline-none focus-visible:before:outline-2 focus-visible:before:-outline-offset-2 focus-visible:before:outline-primary"
                  :data-testid="`chest-${u.id}`"
                  @click="editUnit(u)"
                >
                  Chest
                </button>
                <span class="text-xs text-muted">{{ plural(u.chestCoins, 'coin') }}</span>
              </li>
            </ul>
            <p
              v-if="!stepsOf(u.id).length"
              class="px-5 py-4 text-sm text-muted"
            >
              No lessons yet. Learners do not see an empty unit.
            </p>
            <footer class="flex flex-wrap gap-1 border-t border-default p-1.5">
              <UButton
                v-for="a in ADD"
                :key="a.kind"
                :icon="a.icon"
                :label="a.label"
                color="neutral"
                variant="ghost"
                size="sm"
                :aria-label="a.kind === 'lesson' ? undefined : `Add a ${a.label.toLowerCase()}`"
                :data-testid="`add-${a.kind}-${u.id}`"
                @click="addStep(u.id, a.kind)"
              />
            </footer>
          </section>

          <UEmpty
            v-if="!units.length"
            icon="i-lucide-layers"
            title="The course is empty"
            description="A unit is a few lessons about one thing, with a chest at the end. Add one yourself, or let AI plan several."
            :actions="[{ label: 'Generate with AI', icon: 'i-lucide-sparkles', onClick: generate }, { label: 'Add the first unit', icon: 'i-lucide-plus', color: 'neutral', variant: 'outline', onClick: addUnit }]"
            variant="naked"
            class="py-12"
          />
        </template>
      </div>
    </template>
  </UDashboardPanel>
</template>
