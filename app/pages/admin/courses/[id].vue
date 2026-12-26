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
 * A course in one column, in the order learners walk it: a level's units as cards, their lessons,
 * reviews and tests as rows, the chest at the end. A row opens the lesson on a page of its own;
 * everything else happens in small windows, from the ⋯ menus and the arrows.
 */
definePageMeta({ layout: 'admin', middleware: 'admin' })
const route = useRoute()
const id = Number(route.params.id)
const { data, error, refresh } = await useFetch<BuilderData>(`/api/admin/courses/${id}`, { key: `builder-${id}`, deep: true, getCachedData: freshData })
if (error.value || !data.value) throw createError({ statusCode: 404, statusMessage: 'Course not found', fatal: true })
const course = computed(() => data.value!.course)
const levels = computed(() => data.value!.levels)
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
const levelId = computed(() => (levels.value.some(l => l.id === Number(route.query.level)) ? Number(route.query.level) : levels.value[0]?.id ?? 0))
const level = computed(() => levels.value.find(l => l.id === levelId.value))
const openLevel = (n: number) => navigateTo({ query: { ...route.query, level: n } }, { replace: true })

const units = computed(() => data.value!.units.filter(u => u.levelId === levelId.value))
const mocksOf = (level: number) => data.value!.mocks.filter(m => m.levelId === level)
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
const saveOrder = () => act(() => $fetch(`/api/admin/courses/${id}/order`, { method: 'PUT', body: { levels: levels.value.map(l => ({ id: l.id, units: data.value!.units.filter(u => u.levelId === l.id).map(u => ({ id: u.id, steps: stepsOf(u.id).map(s => s.id) })) })) } }))
function move(what: 'levels' | 'units' | 'steps', siblings: { id: number }[], rowId: number, d: -1 | 1) {
  const before = neighbour(siblings, rowId, d)
  if (before === undefined) return
  const d0 = data.value!
  if (what === 'levels') d0.levels = placeIn(d0.levels, rowId, before, {})
  else if (what === 'units') d0.units = placeIn(d0.units, rowId, before, {})
  else d0.steps = placeIn(d0.steps, rowId, before, {})
  return saveOrder()
}
function moveStepTo(s: BuilderStep, unitId: number) {
  data.value!.steps = placeIn(steps.value, s.id, null, { unitId })
  return saveOrder()
}
function moveUnitTo(u: BuilderUnit, to: number) {
  data.value!.units = placeIn(data.value!.units, u.id, null, { levelId: to })
  return saveOrder()
}

// ---------- Windows ----------
const names = overlay.create(NameModal)
const window = { courseId: id, subject: course.value.subject }
async function addLevel() {
  const n = await names.open({ ...window, type: 'level' }).result
  if (!n) return
  await refresh()
  await openLevel(n)
}
async function addUnit() {
  if (await names.open({ ...window, type: 'unit', levelId: levelId.value }).result) await refresh()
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
  const n = await names.open({ ...window, type: 'mock', levelId: levelId.value }).result
  if (n) await navigateTo(`/admin/mocks/${n}`)
}
async function edit(what: { level: BuilderLevel } | { unit: BuilderUnit }) {
  if (await names.open({ ...window, type: 'level' in what ? 'level' : 'unit', ...what }).result) await refresh()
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
  const r = await ai.open({ courseId: id, subject: course.value.subject, levels: levels.value, levelId: levelId.value, ready: data.value!.ai }).result
  if (!r) return
  await refresh()
  follow(data.value!.job)
  if (r.levelId !== levelId.value) await openLevel(r.levelId)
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
async function remove(path: string, title: string, text: string, action: string, count?: { steps: number, mocks?: number }) {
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
const levelMenu = (l: BuilderLevel): DropdownMenuItem[][] => {
  const own = data.value!.units.filter(u => u.levelId === l.id)
  const count = own.reduce((n, u) => n + stepsOf(u.id).length, 0)
  const tests = mocksOf(l.id).length
  return [
    [
      { label: 'Edit level', icon: 'i-lucide-pencil', onSelect: () => { edit({ level: l }) } },
      { label: 'Move earlier', icon: 'i-lucide-arrow-left', disabled: levels.value[0]?.id === l.id, onSelect: () => { move('levels', levels.value, l.id, -1) } },
      { label: 'Move later', icon: 'i-lucide-arrow-right', disabled: levels.value.at(-1)?.id === l.id, onSelect: () => { move('levels', levels.value, l.id, 1) } }
    ],
    ...(levels.value.length > 1 ? [[{ label: 'Delete level', icon: 'i-lucide-trash-2', color: 'error' as const, onSelect: () => { remove(`/api/admin/levels/${l.id}`, 'Delete this level?', `“${l.title.uz}” and its ${plural(own.length, 'unit')} are deleted for good${withSteps(count, tests)}.`, 'Delete level', { steps: count, mocks: tests }) } }]] : [])
  ]
}
const unitMenu = (u: BuilderUnit): DropdownMenuItem[][] => {
  const own = stepsOf(u.id)
  const can = ready(own)
  const others = levels.value.filter(l => l.id !== u.levelId)
  return [
    [
      { label: 'Edit unit and chest', icon: 'i-lucide-pencil', onSelect: () => { edit({ unit: u }) } },
      { label: u.hidden ? 'Show the unit' : 'Hide the unit', icon: u.hidden ? 'i-lucide-eye' : 'i-lucide-eye-off', onSelect: () => { hideUnit(u) } },
      ...(can.length ? [{ label: can.length === 1 ? 'Show the hidden lesson' : `Show ${can.length} hidden lessons`, icon: 'i-lucide-eye', onSelect: () => { act(() => $fetch(`/api/admin/units/${u.id}/publish`, { method: 'POST' }), 'Learners see them now') } }] : []),
      ...(others.length ? [{ label: 'Move to level', icon: 'i-lucide-corner-down-right', children: others.map(l => ({ label: l.title.uz, onSelect: () => { moveUnitTo(u, l.id) } })) }] : [])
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
      ...(others.length ? [{ label: 'Move to unit', icon: 'i-lucide-corner-down-right', children: others.map(u => ({ label: `${u.emoji} ${u.title.uz}`, onSelect: () => { moveStepTo(s, u.id) } })) }] : [])
    ],
    [{ label: 'Delete', icon: 'i-lucide-trash-2', color: 'error', onSelect: () => { remove(`/api/admin/lessons/${s.id}`, `Delete this ${STEP_NAMES[s.kind].toLowerCase()}?`, `“${s.title.uz}” is deleted for good.`, 'Delete') } }]
  ]
}

// ---------- Mock tests of the level ----------
const mocks = computed(() => mocksOf(levelId.value))
function moveMock(id0: number, d: -1 | 1) {
  const before = neighbour(mocks.value, id0, d)
  if (before === undefined) return
  data.value!.mocks = placeIn(data.value!.mocks, id0, before, {})
  return act(() => $fetch(`/api/admin/courses/${id}/mocks`, { method: 'PUT', body: { levelId: levelId.value, ids: mocks.value.map(m => m.id) } }))
}
const saveMock = (m: BuilderMock, body: Record<string, unknown>, done: string) => act(() => $fetch(`/api/admin/mocks/${m.id}`, { method: 'PUT', body }), done)
const mockMenu = (m: BuilderMock): DropdownMenuItem[][] => {
  const shownNow = m.status === 'published'
  const others = levels.value.filter(l => l.id !== m.levelId)
  return [
    [
      { label: shownNow ? 'Hide from learners' : 'Show to learners', icon: shownNow ? 'i-lucide-eye-off' : 'i-lucide-eye', disabled: !shownNow && !m.questions, onSelect: () => { saveMock(m, { status: shownNow ? 'draft' : 'published' }, shownNow ? 'Hidden from learners' : 'Learners see it now') } },
      { label: 'Copy', icon: 'i-lucide-copy', onSelect: () => { act(() => $fetch(`/api/admin/mocks/${m.id}/copy`, { method: 'POST' }), 'Copied right below') } },
      ...(others.length ? [{ label: 'Move to level', icon: 'i-lucide-corner-down-right', children: others.map(l => ({ label: l.title.uz, onSelect: () => { saveMock(m, { levelId: l.id }, `Moved to “${l.title.uz}”`) } })) }] : [])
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

        <!-- Levels: folders for the units. Learners walk them all as one path and see no level names. -->
        <div
          v-if="view === 'content' || levels.length > 1"
          class="flex flex-wrap items-center gap-1.5"
          data-testid="levels"
        >
          <span
            v-for="l in levels"
            :key="l.id"
            class="flex items-center rounded-lg border"
            :class="l.id === levelId ? 'border-primary bg-primary/10' : 'border-default bg-default'"
          >
            <button
              type="button"
              class="min-h-9 rounded-lg px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-primary"
              :class="[l.id === levelId ? 'text-primary' : 'text-toned hover:text-highlighted', l.id === levelId && view === 'content' ? 'pe-1' : '']"
              :aria-pressed="l.id === levelId"
              :data-testid="`level-${l.id}`"
              @click="openLevel(l.id)"
            >
              {{ l.title.uz }}
            </button>
            <UDropdownMenu
              v-if="l.id === levelId && view === 'content'"
              :items="levelMenu(l)"
            >
              <UButton
                icon="i-lucide-ellipsis"
                variant="ghost"
                size="sm"
                :aria-label="`Actions for level ${l.title.uz}`"
                data-testid="level-menu"
              />
            </UDropdownMenu>
          </span>
          <UButton
            v-if="view === 'content'"
            icon="i-lucide-plus"
            label="Add level"
            color="neutral"
            variant="ghost"
            size="sm"
            data-testid="add-level"
            @click="addLevel"
          />
        </div>

        <BuilderReport
          v-if="view === 'results'"
          :course-id="id"
          :level-id="levels.length > 1 ? levelId : undefined"
        />

        <BuilderMockList
          v-else-if="view === 'mocks'"
          :mocks="mocks"
          :level="level?.title.uz ?? ''"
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
              <span class="me-1.5 text-xl leading-none">{{ u.emoji }}</span>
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
                  @click="edit({ unit: u })"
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
            :title="data!.units.length ? `“${level?.title.uz}” has no units yet` : 'The course is empty'"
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
