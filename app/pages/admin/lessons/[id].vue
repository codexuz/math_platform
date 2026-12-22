<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import ActivityModal from '~/components/builder/ActivityModal.vue'
import AiQuestions from '~/components/builder/AiQuestions.vue'
import AiStep from '~/components/builder/AiStep.vue'
import BankModal from '~/components/builder/BankModal.vue'
import QuestionModal from '~/components/builder/QuestionModal.vue'

/**
 * One lesson, review or test on a page of its own. The lecture's blocks show as learners see them
 * and are edited in place; games and questions are edited in windows. Each Save keeps one thing.
 * "Preview" plays it all on a phone.
 */
definePageMeta({ layout: 'admin', middleware: 'admin' })
const route = useRoute()
const id = Number(route.params.id)
const { data, error, refresh } = await useFetch<LessonData>(`/api/admin/lessons/${id}`, { key: `builder-lesson-${id}`, getCachedData: freshData })
if (error.value || !data.value) throw createError({ statusCode: 404, statusMessage: 'Lesson not found', fatal: true })
const lesson = computed(() => data.value!.lesson)
const course = computed(() => data.value!.course)
const kind = lesson.value.kind
const what = STEP_NAMES[kind].toLowerCase()
const subject = course.value.subject
const courseUrl = computed(() => ({ path: `/admin/courses/${course.value.id}`, query: { level: data.value!.unit.levelId } }))
useSeoMeta({ title: () => `${lesson.value.title.uz} · Courses`, robots: 'noindex' })
const { ok, fail } = useAdminToast()
const attempt = useTry()
const confirm = useConfirm()
const overlay = useOverlay()

// ---------- Saving: one thing at a time ----------
const saving = ref(false)
/** Sends what changed; what is not named stays as it is. Says so when the lesson had to be hidden. */
async function save(body: Record<string, unknown>, done?: string): Promise<boolean> {
  saving.value = true
  const live = lesson.value.status === 'published'
  const r = await attempt(() => $fetch<{ status: 'draft' | 'published', gap: string | null }>(`/api/admin/lessons/${id}`, { method: 'PUT', body }))
  if (r) {
    await refresh()
    if (live && r.status === 'draft' && body.status !== 'draft') fail({ data: { statusMessage: `The ${what} is hidden from learners again. ${r.gap}` } })
    else if (done) ok(done)
  }
  saving.value = false
  return !!r
}
const shown = computed(() => lesson.value.status === 'published')
const self = computed(() => data.value!.mates.find(m => m.id === id)!)
const gap = computed(() => stepGap(self.value, data.value!.mates))
const toggle = () => save({ status: shown.value ? 'draft' : 'published' }, shown.value ? 'Hidden from learners' : course.value.status === 'published' ? 'Learners see it now' : 'Learners will see it once the course is published')

// ---------- AI writes in the background ----------
const { job, follow } = useWriting(refresh)
onMounted(() => { if (data.value!.job) follow({ id: data.value!.job, steps: [id] }) })
const locked = computed(() => !!job.value || saving.value)
async function writeWithAi() {
  if (!data.value!.ai) return navigateTo('/admin/ai')
  const made = await overlay.create(AiStep).open({ lessonId: id, title: lesson.value.title.uz, kind, subject }).result
  if (made) follow({ id: made, steps: [id] })
}

// ---------- Settings ----------
const settings = () => ({ title: loc3(lesson.value.title), summary: loc3(lesson.value.summary), premium: lesson.value.premium, minutes: lesson.value.testMinutes })
const form = ref(settings())
const settingsChanged = computed(() => JSON.stringify(form.value) !== JSON.stringify(settings()))
watch(lesson, (_, before) => {
  // Someone else's change shows unless this form has one of its own.
  if (JSON.stringify(form.value) === JSON.stringify({ title: loc3(before.title), summary: loc3(before.summary), premium: before.premium, minutes: before.testMinutes })) form.value = settings()
})
const saveSettings = () => save({ title: locOut(form.value.title), summary: locOpt(form.value.summary), premium: form.value.premium, ...(kind === 'test' ? { testMinutes: form.value.minutes } : {}) }, 'Saved')

// ---------- Lecture ----------
const fresh = ref<{ key: number, kind: BlockKind }[]>([])
const stays = () => data.value!.blocks.map(b => ({ id: b.id }) as { id?: number, data?: BlockData })
const shownBlock = (blockId: number) => data.value!.shown.find(b => b.id === blockId)
const saveBlock = (i: number, d: BlockData) => save({ blocks: stays().map((b, k) => (k === i ? { ...b, data: d } : b)) })
const addBlock = (d: BlockData) => save({ blocks: [...stays(), { data: d }] })
function moveBlock(i: number, d: -1 | 1) {
  const list = stays()
  const [x] = list.splice(i, 1)
  list.splice(i + d, 0, x!)
  return save({ blocks: list })
}
const removeBlock = (i: number) => confirm({ title: `Delete this ${blockLook(data.value!.blocks[i]!.data.kind).name.toLowerCase()}?`, text: 'It is taken out of the lecture for good.', action: 'Delete', run: async () => { await save({ blocks: stays().filter((_, k) => k !== i) }) } })
const blockMenu = computed((): DropdownMenuItem[][] => [BLOCK_MENU.filter(b => b.kind !== 'words' || isTaughtLang(subject)).map(b => ({ label: b.name, description: b.about, icon: b.icon, onSelect: () => { fresh.value.push({ key: formKey(), kind: b.kind }) } }))])
const asks = computed(() => lesson.value.questionIds.map((q, i) => ({ value: q, label: `${i + 1}. ${oneLine(data.value!.questions[q]?.stem).slice(0, 60)}` })))

/** Blocks open with something changed in them: leaving would lose it. */
const unsaved = ref(new Set<string>())
const mark = (key: string, on: boolean) => { unsaved.value[on ? 'add' : 'delete'](key) }
const dirty = computed(() => unsaved.value.size > 0 || settingsChanged.value)
const warn = (e: BeforeUnloadEvent) => { if (dirty.value) e.preventDefault() }
onMounted(() => window.addEventListener('beforeunload', warn))
onBeforeUnmount(() => window.removeEventListener('beforeunload', warn))
onBeforeRouteLeave(async (to) => {
  if (!dirty.value || to.path === route.path) return true
  return confirm({ title: 'Leave without saving?', text: 'What you changed and did not save is lost.', action: 'Leave', run: async () => {} })
})

// ---------- Games ----------
const activities = computed(() => data.value!.activities)
const editActivity = (type: Activity['type'], i?: number) => overlay.create(ActivityModal).open({
  type, subject, ai: data.value!.ai, activity: i === undefined ? undefined : activities.value[i],
  save: a => save({ activities: i === undefined ? [...activities.value, a] : activities.value.map((x, k) => (k === i ? a : x)) })
})
function moveActivity(i: number, d: -1 | 1) {
  const list = [...activities.value]
  const [x] = list.splice(i, 1)
  list.splice(i + d, 0, x!)
  return save({ activities: list })
}
const removeActivity = (i: number) => confirm({ title: 'Delete this exercise?', text: 'It is taken out of the lesson for good. Its words stay in the shared list.', action: 'Delete', run: async () => { await save({ activities: activities.value.filter((_, k) => k !== i) }) } })
const words = useFetch<(Word & { id: number })[]>('/api/admin/words', { key: 'builder-words', default: () => [], immediate: isTaughtLang(subject), lazy: true }).data
const wordFaces = (a: Activity) => (a.type === 'words' ? a.words.flatMap(k => words.value.find(w => w.key === k) ?? []) : [])

// ---------- Questions ----------
const slot = kind === 'test' ? 'testQuestionIds' as const : 'questionIds' as const
const ids = computed(() => lesson.value[slot])
const room = computed(() => LESSON_PROBLEMS_MAX - ids.value.length)
const setIds = (list: number[]) => save({ [slot]: list })
async function openQuestion(q?: number) {
  const changed = await overlay.create(QuestionModal).open({ courseId: course.value.id, id: q, live: shown.value, add: n => setIds([...ids.value, n]) }).result
  if (!changed) return
  await refresh()
  // Deleted in its window: it leaves the list too.
  const gone = ids.value.filter(n => !data.value!.questions[n])
  if (gone.length) await setIds(ids.value.filter(n => !gone.includes(n)))
}
const fromBank = () => overlay.create(BankModal).open({ have: ids.value, room: room.value, add: list => setIds([...ids.value, ...list]) })
async function askAi() {
  const n = await overlay.create(AiQuestions).open({ lessonId: id, ready: data.value!.ai, room: room.value }).result
  if (n) await refresh()
}
function moveQuestion(i: number, d: -1 | 1) {
  const list = [...ids.value]
  ;[list[i], list[i + d]] = [list[i + d]!, list[i]!]
  return setIds(list)
}
const dropQuestion = (i: number) => confirm({ title: `Take out question ${i + 1}?`, text: 'It leaves this list and stays in the question bank.', action: 'Take out', run: async () => { await setIds(ids.value.filter((_, k) => k !== i)) } })
const TYPE_ICONS: Record<QuestionType, string> = { single: 'i-lucide-circle-dot', multi: 'i-lucide-square-check', blanks: 'i-lucide-text-cursor-input', number: 'i-lucide-hash', expression: 'i-lucide-square-function', two_part: 'i-lucide-columns-2', matching: 'i-lucide-git-compare-arrows' }
const keyOf = (q: BuilderQuestion) => describeAnswer(q.answer, q.type, q.content.uz)

const exerciseMenu = computed((): DropdownMenuItem[][] => {
  const full = activities.value.length >= ACTIVITIES_MAX
  const none = room.value <= 0
  return [
    ...(subject === 'exam'
      ? []
      : [isTaughtLang(subject)
          ? [
              { label: 'Word games', description: 'Pairs, catching, spelling and sorting', icon: 'i-lucide-languages', disabled: full, onSelect: () => { editActivity('words') } },
              { label: 'Sentences', description: 'Put the words in order', icon: 'i-lucide-message-circle', disabled: full, onSelect: () => { editActivity('sentences') } }
            ]
          : [{ label: 'Number games', description: 'New numbers every time', icon: 'i-lucide-blocks', disabled: full, onSelect: () => { editActivity('maths') } }]]),
    [
      { label: 'Question', description: 'With an answer and a solution', icon: 'i-lucide-circle-help', disabled: none, onSelect: () => { openQuestion() } },
      { label: 'Questions with AI', description: 'From a topic or a text', icon: 'i-lucide-sparkles', disabled: none, onSelect: () => { askAi() } },
      { label: 'Questions from the bank', description: 'Written before', icon: 'i-lucide-library', disabled: none, onSelect: () => { fromBank() } }
    ]
  ]
})

// ---------- Preview ----------
const preview = computed({ get: () => route.query.view === 'preview', set: (v) => { navigateTo({ query: { view: v ? 'preview' : undefined } }, { replace: true }) } })
const part = ref<string | null>(null)
const phone = useTemplateRef('phone')
function play(p: string | null) {
  part.value = p
  if (preview.value) phone.value?.open(p)
  else preview.value = true
}
const parts = computed(() => [
  { id: null, icon: 'i-lucide-play', label: 'From the start', hint: '' },
  ...data.value!.shown.map(b => ({ id: `block-${b.id}`, icon: blockLook(b.kind).icon, label: ('title' in b && b.title) || blockLook(b.kind).name, hint: 'Lecture' })),
  ...(activities.value.length || (kind === 'review' && data.value!.mates.some(m => m.activities)) ? [{ id: 'games', icon: 'i-lucide-blocks', label: kind === 'review' ? 'Games of the unit' : activities.value.map(a => activityName(a)).join(', '), hint: 'Games' }] : []),
  ...ids.value.flatMap((q, i) => (data.value!.questions[q] ? [{ id: `question-${q}`, icon: TYPE_ICONS[data.value!.questions[q]!.type], label: oneLine(data.value!.questions[q]!.stem), hint: `Question ${i + 1}` }] : []))
])

// ---------- The rest ----------
async function copy() {
  const r = await attempt(() => $fetch<{ id: number }>(`/api/admin/lessons/${id}/copy`, { method: 'POST' }))
  if (!r) return
  ok('Copied. This is the copy.')
  await navigateTo(`/admin/lessons/${r.id}`)
}
const menu = computed((): DropdownMenuItem[][] => [
  [{ label: 'Copy', icon: 'i-lucide-copy', onSelect: () => { copy() } }],
  [{ label: 'Delete', icon: 'i-lucide-trash-2', color: 'error', onSelect: async () => {
    if (!(await confirm({ title: `Delete this ${what}?`, text: `“${lesson.value.title.uz}” is deleted for good. Learners’ progress in it goes too.`, action: 'Delete', run: () => $fetch(`/api/admin/lessons/${id}`, { method: 'DELETE' }) }))) return
    unsaved.value.clear()
    form.value = settings()
    await navigateTo(courseUrl.value)
  } }]
])
// "?question=12" opens that question (from the course's results).
onMounted(() => {
  const q = Number(route.query.question)
  if (q && ids.value.includes(q)) openQuestion(q)
})
</script>

<template>
  <UDashboardPanel id="lesson">
    <template #header>
      <UDashboardNavbar
        :title="lesson.title.uz"
        :ui="{ root: 'gap-2', left: 'min-w-0 flex-1', title: 'min-w-0 truncate' }"
      >
        <template #leading>
          <UDashboardSidebarCollapse />
          <UButton
            icon="i-lucide-arrow-left"
            color="neutral"
            variant="ghost"
            :to="courseUrl"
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
            @click="preview = !preview"
          />
          <UButton
            :icon="shown ? 'i-lucide-eye-off' : 'i-lucide-eye'"
            :label="shown ? 'Hide' : 'Show to learners'"
            :aria-label="shown ? 'Hide from learners' : 'Show to learners'"
            :color="shown ? 'neutral' : 'success'"
            :variant="shown ? 'outline' : 'solid'"
            :ui="{ label: 'max-sm:hidden' }"
            :disabled="(!shown && !!gap) || locked"
            :title="!shown && gap ? gap : undefined"
            data-testid="show-lesson"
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
              data-testid="lesson-menu"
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
            :to="courseUrl"
            class="hover:text-highlighted hover:underline"
          >{{ course.title.uz }}</NuxtLink>
          <UIcon
            name="i-lucide-chevron-right"
            class="size-4"
          />
          <NuxtLink
            :to="courseUrl"
            class="hover:text-highlighted hover:underline"
          >{{ data!.unit.title.uz }}</NuxtLink>
          <UBadge
            v-if="kind !== 'lesson'"
            :label="STEP_NAMES[kind]"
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
            data-testid="lesson-status"
          />
        </nav>

        <!-- Preview -->
        <div
          v-if="preview"
          class="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]"
          data-testid="preview"
        >
          <div class="space-y-3">
            <p class="text-sm text-muted">
              {{ unsaved.size || settingsChanged ? 'This is the saved lesson: changes you have not saved yet are not in it.' : 'Play it as a learner does. Nothing is counted.' }}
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
            :part="part"
            class="lg:sticky lg:top-0"
          />
        </div>

        <!-- Editing: kept in the page while previewing, so open editors keep their text. -->
        <div
          v-show="!preview"
          class="space-y-5"
          data-testid="lesson-edit"
        >
          <div
            v-if="job"
            class="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm"
            role="status"
            data-testid="ai-progress"
          >
            <UIcon
              name="i-lucide-loader-circle"
              class="size-5 shrink-0 animate-spin text-primary"
            />
            <span class="font-medium text-highlighted">AI is writing this {{ what }}. It takes a minute or two, and editing waits until it is done.</span>
          </div>
          <div
            v-else-if="gap"
            class="flex items-start gap-2.5 rounded-2xl border border-warning/40 bg-warning/10 px-4 py-3 text-sm font-medium text-highlighted"
            data-testid="lesson-gap"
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
              testid="lesson-title"
            />
            <BuilderLocField
              v-if="kind === 'lesson'"
              v-model="form.summary"
              label="What it teaches"
              hint="One sentence for learners. AI writes by it too."
              multiline
              :maxlength="600"
              testid="lesson-summary"
            />
            <div class="flex flex-wrap items-end gap-x-8 gap-y-4">
              <UFormField
                v-if="kind === 'test'"
                label="Time limit"
              >
                <UInputNumber
                  v-model="form.minutes"
                  :min="1"
                  :max="180"
                  :format-options="{ style: 'unit', unit: 'minute', unitDisplay: 'long' }"
                  class="w-44"
                  data-testid="test-minutes"
                />
              </UFormField>
              <USwitch
                v-if="kind !== 'review'"
                v-model="form.premium"
                :label="`Premium ${what}`"
                description="Only learners with a subscription can open it."
              />
              <UButton
                v-if="kind !== 'review'"
                icon="i-lucide-sparkles"
                label="Write with AI"
                color="neutral"
                variant="outline"
                class="sm:ms-auto"
                :disabled="locked"
                data-testid="ai-step"
                @click="writeWithAi"
              />
            </div>
            <div
              v-if="settingsChanged"
              class="flex justify-end gap-2 border-t border-default pt-3"
            >
              <UButton
                label="Undo"
                color="neutral"
                variant="ghost"
                @click="form = settings()"
              />
              <UButton
                label="Save"
                :loading="saving"
                :disabled="!form.title.uz.trim() || locked"
                data-testid="settings-save"
                @click="saveSettings"
              />
            </div>
          </section>

          <!-- Lecture -->
          <template v-if="kind === 'lesson'">
            <div class="pt-3">
              <h2 class="text-lg font-bold text-highlighted">
                Lecture
              </h2>
              <p class="text-sm text-muted">
                What learners read, watch or listen to first.
              </p>
            </div>
            <BuilderBlockCard
              v-for="(b, i) in data!.blocks"
              :key="b.id"
              :kind="b.data.kind"
              :data="b.data"
              :shown="shownBlock(b.id)"
              :first="i === 0"
              :last="i === data!.blocks.length - 1"
              :locked="locked"
              :subject="subject"
              :ai="data!.ai"
              :media="data!.media"
              :asks="asks"
              :save="d => saveBlock(i, d)"
              :data-testid="`block-${i}`"
              @move="d => moveBlock(i, d)"
              @remove="removeBlock(i)"
              @changed="v => mark(`block-${b.id}`, v)"
            />
            <BuilderBlockCard
              v-for="f in fresh"
              :key="`new-${f.key}`"
              :kind="f.kind"
              :locked="locked"
              :subject="subject"
              :ai="data!.ai"
              :media="data!.media"
              :asks="asks"
              :save="addBlock"
              data-testid="new-block"
              @cancel="fresh = fresh.filter(x => x.key !== f.key)"
              @changed="v => mark(`new-${f.key}`, v)"
            />
            <UDropdownMenu
              :items="blockMenu"
              :content="{ align: 'start' }"
              :ui="{ content: 'w-80' }"
            >
              <UButton
                icon="i-lucide-plus"
                label="Add block"
                trailing-icon="i-lucide-chevron-down"
                color="neutral"
                variant="outline"
                :disabled="locked"
                data-testid="add-block"
              />
            </UDropdownMenu>
          </template>

          <!-- What a review repeats -->
          <section
            v-if="kind === 'review'"
            class="space-y-4 rounded-2xl border border-default bg-default p-4 sm:p-5"
          >
            <div>
              <h2 class="text-lg font-bold text-highlighted">
                What it repeats
              </h2>
              <p class="text-sm text-muted">
                Nothing to write here: it picks games and questions of this unit’s lessons, new ones each time.
              </p>
            </div>
            <ul class="space-y-2.5 text-sm">
              <li
                v-for="m in data!.mates.filter(x => x.kind === 'lesson')"
                :key="m.id"
                class="flex items-center gap-2.5"
              >
                <UIcon
                  :name="m.activities || m.problems ? 'i-lucide-check' : 'i-lucide-minus'"
                  class="size-5"
                  :class="m.activities || m.problems ? 'text-success' : 'text-dimmed'"
                />
                <NuxtLink
                  :to="`/admin/lessons/${m.id}`"
                  class="font-medium text-highlighted hover:text-primary hover:underline"
                >{{ m.title.uz }}</NuxtLink>
                <span class="text-muted">{{ m.activities || m.problems ? `${plural(m.activities, 'game')}, ${plural(m.problems, 'question')}` : 'no exercises yet' }}</span>
              </li>
            </ul>
          </section>

          <!-- Exercises -->
          <template v-else>
            <div class="pt-3">
              <h2 class="text-lg font-bold text-highlighted">
                {{ kind === 'test' ? 'Questions' : 'Exercises' }}
              </h2>
              <p class="text-sm text-muted">
                {{ kind === 'test' ? 'Asked in this order. Answers show when the test is finished.' : subject === 'exam' ? 'Questions, with the solution after each answer.' : 'Games first, then questions with the solution after each answer.' }}
              </p>
            </div>

            <section
              v-for="(a, i) in kind === 'lesson' ? activities : []"
              :key="`${i}-${a.type}`"
              class="rounded-2xl border border-default bg-default"
              :data-testid="`activity-${i}`"
            >
              <header class="flex items-center gap-0.5 border-b border-default py-1.5 ps-4 pe-2">
                <UIcon
                  :name="a.type === 'maths' ? 'i-lucide-blocks' : a.type === 'words' ? 'i-lucide-languages' : 'i-lucide-message-circle'"
                  class="me-2 size-5 shrink-0 text-primary"
                />
                <h3 class="min-w-0 flex-1 truncate text-sm font-semibold text-highlighted">
                  {{ activityName(a) }}
                </h3>
                <UButton
                  icon="i-lucide-smartphone"
                  label="Try"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  :ui="{ label: 'max-sm:hidden' }"
                  aria-label="Try the games on the phone"
                  @click="play('games')"
                />
                <UButton
                  icon="i-lucide-chevron-up"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  aria-label="Move up"
                  :disabled="i === 0 || locked"
                  @click="moveActivity(i, -1)"
                />
                <UButton
                  icon="i-lucide-chevron-down"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  aria-label="Move down"
                  :disabled="i === activities.length - 1 || locked"
                  @click="moveActivity(i, 1)"
                />
                <UButton
                  icon="i-lucide-pencil"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  :aria-label="`Edit ${activityName(a).toLowerCase()}`"
                  :disabled="locked"
                  data-testid="activity-edit"
                  @click="editActivity(a.type, i)"
                />
                <UButton
                  icon="i-lucide-trash-2"
                  color="error"
                  variant="ghost"
                  size="sm"
                  :aria-label="`Delete ${activityName(a).toLowerCase()}`"
                  :disabled="locked"
                  @click="removeActivity(i)"
                />
              </header>
              <div class="space-y-3 p-4 text-sm sm:px-5">
                <ul
                  v-if="a.type === 'words'"
                  class="flex flex-wrap gap-1.5"
                >
                  <li
                    v-for="w in wordFaces(a)"
                    :key="w.key"
                    class="rounded-lg bg-elevated/70 px-2.5 py-1.5 font-medium text-highlighted"
                  >
                    {{ w.emoji }} {{ w.forms[subject as TaughtLang] }}
                  </li>
                </ul>
                <ul
                  v-if="a.type === 'sentences'"
                  class="space-y-1.5"
                >
                  <li
                    v-for="(s, k) in a.items"
                    :key="k"
                  >
                    <span class="font-medium text-highlighted">{{ s.text }}</span> <span class="text-muted">{{ s.meaning.uz }}</span>
                  </li>
                </ul>
                <p
                  v-else
                  class="text-muted"
                >
                  {{ activityLine(a) }}
                </p>
              </div>
            </section>

            <section
              v-if="ids.length"
              class="rounded-2xl border border-default bg-default"
              data-testid="questions"
            >
              <header class="flex items-center gap-2 border-b border-default py-1.5 ps-4 pe-2">
                <UIcon
                  name="i-lucide-circle-help"
                  class="size-5 shrink-0 text-primary"
                />
                <h3 class="min-w-0 flex-1 text-sm font-semibold text-highlighted">
                  {{ plural(ids.length, 'question') }}
                </h3>
                <UButton
                  icon="i-lucide-smartphone"
                  label="Try"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  :ui="{ label: 'max-sm:hidden' }"
                  aria-label="Try the questions on the phone"
                  data-testid="try-questions"
                  @click="play(`question-${ids[0]}`)"
                />
              </header>
              <ol class="divide-y divide-default">
                <li
                  v-for="(q, i) in ids"
                  :key="q"
                  class="flex items-center gap-1 py-2 ps-4 pe-2"
                  :data-testid="`question-${i}`"
                >
                  <span class="w-5 shrink-0 text-sm text-muted tabular">{{ i + 1 }}</span>
                  <template v-if="data!.questions[q]">
                    <UIcon
                      :name="TYPE_ICONS[data!.questions[q]!.type]"
                      :title="TYPE_LABELS[data!.questions[q]!.type]"
                      class="me-2 size-4.5 shrink-0 text-muted max-sm:hidden"
                    />
                    <button
                      type="button"
                      class="min-w-0 flex-1 rounded-md text-start focus-visible:outline-2 focus-visible:outline-primary"
                      :aria-label="`Edit question ${i + 1}`"
                      :disabled="locked"
                      @click="openQuestion(q)"
                    >
                      <MathText
                        :text="oneLine(data!.questions[q]!.stem)"
                        inline
                        class="block truncate text-sm font-medium text-highlighted"
                      />
                      <span class="flex items-center gap-1 text-xs text-success">
                        <UIcon
                          name="i-lucide-check"
                          class="size-3.5 shrink-0"
                        /><MathText
                          :text="keyOf(data!.questions[q]!)"
                          inline
                          class="truncate"
                        />
                      </span>
                    </button>
                  </template>
                  <span
                    v-else
                    class="flex-1 text-sm text-muted"
                  >Deleted question</span>
                  <UButton
                    icon="i-lucide-chevron-up"
                    color="neutral"
                    variant="ghost"
                    size="sm"
                    :disabled="i === 0 || locked"
                    :aria-label="`Move question ${i + 1} up`"
                    @click="moveQuestion(i, -1)"
                  />
                  <UButton
                    icon="i-lucide-chevron-down"
                    color="neutral"
                    variant="ghost"
                    size="sm"
                    :disabled="i === ids.length - 1 || locked"
                    :aria-label="`Move question ${i + 1} down`"
                    data-testid="question-down"
                    @click="moveQuestion(i, 1)"
                  />
                  <UButton
                    icon="i-lucide-x"
                    color="neutral"
                    variant="ghost"
                    size="sm"
                    :disabled="locked"
                    :aria-label="`Take out question ${i + 1}`"
                    data-testid="question-drop"
                    @click="dropQuestion(i)"
                  />
                </li>
              </ol>
              <footer class="flex flex-wrap gap-1 border-t border-default p-1.5">
                <UButton
                  icon="i-lucide-plus"
                  label="Add question"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  :disabled="room <= 0 || locked"
                  data-testid="add-question"
                  @click="openQuestion()"
                />
                <UButton
                  icon="i-lucide-sparkles"
                  label="Questions with AI"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  :disabled="room <= 0 || locked"
                  data-testid="ai-questions"
                  @click="askAi"
                />
                <UButton
                  icon="i-lucide-library"
                  label="From the bank"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  :disabled="room <= 0 || locked"
                  data-testid="bank"
                  @click="fromBank"
                />
              </footer>
            </section>
            <UDropdownMenu
              v-if="kind === 'lesson' || !ids.length"
              :items="kind === 'test' ? exerciseMenu.slice(-1) : exerciseMenu"
              :content="{ align: 'start' }"
              :ui="{ content: 'w-80' }"
            >
              <UButton
                icon="i-lucide-plus"
                :label="kind === 'test' ? 'Add questions' : 'Add exercise'"
                trailing-icon="i-lucide-chevron-down"
                color="neutral"
                variant="outline"
                :disabled="locked"
                data-testid="add-exercise"
              />
            </UDropdownMenu>
          </template>
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
