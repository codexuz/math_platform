<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import ActivityModal from '~/components/builder/ActivityModal.vue'
import AiExercises from '~/components/builder/AiExercises.vue'
import AiQuestions from '~/components/builder/AiQuestions.vue'
import AiStep from '~/components/builder/AiStep.vue'
import ExerciseModal from '~/components/builder/ExerciseModal.vue'
import QuestionModal from '~/components/builder/QuestionModal.vue'

/**
 * One lesson, review or test on a page of its own. What a lesson holds is one list: its blocks show
 * as learners see them and are edited in place; each exercise is a card with its rules, its text or recording, and its
 * questions or practice, edited in windows. Each Save keeps one thing. "Preview" plays it on a phone.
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
/** The ids of what the last request added. */
const made = ref<number[]>([])
/** Sends a change; what is not named stays as it is. Says so when the lesson had to be hidden. */
async function send(path: string, method: 'PUT' | 'POST' | 'DELETE', body?: Record<string, unknown>, done?: string): Promise<boolean> {
  saving.value = true
  const live = lesson.value.status === 'published'
  const r = await attempt(() => $fetch<{ status?: 'draft' | 'published', gap?: string | null, ids?: number[] }>(path, { method, body }))
  made.value = r?.ids ?? []
  if (r) {
    await refresh()
    if (live && r.status === 'draft' && body?.status !== 'draft') fail({ data: { statusMessage: `The ${what} is hidden from learners again. ${r.gap}` } })
    else if (done) ok(done)
  }
  saving.value = false
  return !!r
}
const save = (body: Record<string, unknown>, done?: string) => send(`/api/admin/lessons/${id}`, 'PUT', body, done)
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
const settingsOf = (l: LessonData['lesson']) => ({ title: loc3(l.title), summary: loc3(l.summary), premium: l.premium, minutes: (kind === 'test' ? l.testMinutes : l.minutes) as number | null, opensAt: toField(l.opensAt), dueAt: toField(l.dueAt) })
const settings = () => settingsOf(lesson.value)
const form = ref(settings())
const settingsChanged = computed(() => JSON.stringify(form.value) !== JSON.stringify(settings()))
watch(lesson, (_, before) => {
  // Someone else's change shows unless this form has one of its own.
  if (JSON.stringify(form.value) === JSON.stringify(settingsOf(before))) form.value = settings()
})
const saveSettings = () => save({
  title: locOut(form.value.title), summary: locOpt(form.value.summary), premium: form.value.premium, opensAt: fromField(form.value.opensAt), dueAt: fromField(form.value.dueAt),
  ...(kind === 'test' ? { testMinutes: form.value.minutes ?? undefined } : { minutes: form.value.minutes || null })
}, 'Saved')
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone

// ---------- What the lesson holds: blocks and exercises in one order ----------
const fresh = ref<{ key: number, kind: BlockKind }[]>([])
type Item = { kind: 'block' | 'exercise', id?: number, data?: BlockData }
const stays = (): Item[] => data.value!.order.map(x => ({ ...x }))
const items = computed(() => data.value!.order.flatMap((o): ({ key: string, block: LessonData['blocks'][number], shown?: LessonBlockView } | { key: string, exercise: BuilderExercise })[] => {
  const key = `${o.kind}-${o.id}`
  if (o.kind === 'block') {
    const block = data.value!.blocks.find(b => b.id === o.id)
    return block ? [{ key, block, shown: data.value!.shown.find(b => b.id === o.id) }] : []
  }
  const exercise = exercises.value.find(x => x.id === o.id)
  return exercise ? [{ key, exercise }] : []
}))
const saveBlock = (blockId: number, d: BlockData) => save({ items: stays().map(x => (x.kind === 'block' && x.id === blockId ? { ...x, data: d } : x)) })
const addBlock = (d: BlockData) => save({ items: [...stays(), { kind: 'block', data: d }] })
function move(i: number, d: -1 | 1) {
  const list = stays()
  const [x] = list.splice(i, 1)
  list.splice(i + d, 0, x!)
  return save({ items: list })
}
const removeBlock = (b: LessonData['blocks'][number]) => confirm({ title: `Delete this ${blockLook(b.data.kind).name.toLowerCase()}?`, text: 'It is taken out of the lesson for good.', action: 'Delete', run: async () => { await save({ items: stays().filter(x => x.kind !== 'block' || x.id !== b.id) }) } })
const blockMenu = computed((): DropdownMenuItem[][] => [BLOCK_MENU.filter(b => b.kind !== 'words' || isTaughtLang(subject)).map(b => ({ label: b.name, description: b.about, icon: b.icon, onSelect: () => { fresh.value.push({ key: formKey(), kind: b.kind }) } }))])
const asks = computed(() => exercises.value.flatMap(x => x.questionIds).map((q, i) => ({ value: q, label: `${i + 1}. ${oneLine(data.value!.questions[q]?.stem).slice(0, 60)}` })))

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

// ---------- Exercises ----------
const exercises = computed(() => data.value!.exercises)
const full = computed(() => exercises.value.length >= EXERCISES_MAX)
const addExercises = (list: (Pick<BuilderExercise, 'form'> & Partial<BuilderExercise>)[]) => send(`/api/admin/lessons/${id}/exercises`, 'POST', { exercises: list })
const saveExercise = (x: BuilderExercise, change: Partial<BuilderExercise>) => send(`/api/admin/exercises/${x.id}`, 'PUT', change)
const copyExercise = (x: BuilderExercise) => send(`/api/admin/exercises/${x.id}/copy`, 'POST', undefined, 'Copied right below')
const removeExercise = (x: BuilderExercise) => confirm({ title: 'Delete this exercise?', text: `${x.form === 'game' ? 'Its words stay in the shared list.' : 'Its questions are deleted with it.'} Learners’ results in it are deleted too.`, action: 'Delete', run: async () => { await send(`/api/admin/exercises/${x.id}`, 'DELETE') } })
/** The window of an exercise's text or recording, and its rules; without one, of a new exercise, whose first question comes next. */
async function editSettings(form: ExerciseForm, x?: BuilderExercise) {
  let added: number | undefined
  await overlay.create(ExerciseModal).open({
    form, exercise: x, written: x?.questionIds.some(q => data.value!.questions[q]?.type === 'essay'),
    save: async (v) => {
      if (x) return saveExercise(x, v)
      const done = await addExercises([{ form, ...v }])
      added = made.value[0]
      return done
    }
  }).result
  const next = exercises.value.find(e => e.id === added)
  if (next) openQuestion(undefined, next)
}
const editGame = (type: Activity['type'], x?: BuilderExercise) => overlay.create(ActivityModal).open({
  type, subject, ai: data.value!.ai, activity: x?.game ?? undefined, save: game => (x ? saveExercise(x, { game }) : addExercises([{ form: 'game', game }]))
})
const { data: words, refresh: refreshWords } = useWords(subject, isTaughtLang(subject))
const wordFaces = (a: Activity | null) => (a?.type === 'words' ? a.words.flatMap(k => words.value.find(w => w.key === k) ?? []) : [])

// ---------- Questions: of an exercise, of the test, or of an exercise that starts with them ----------
const ids = computed(() => lesson.value.questionIds)
const idsOf = (x?: BuilderExercise) => (x ? exercises.value.find(e => e.id === x.id)?.questionIds ?? [] : kind === 'test' ? ids.value : [])
const orderIds = (list: number[], x?: BuilderExercise) => (x ? send(`/api/admin/exercises/${x.id}`, 'PUT', { questions: list }) : save({ questions: list }))
const dropQuestion = (q: number) => send(`/api/admin/questions/${q}`, 'DELETE')
/** Options such as "True" are written in the language taught when it is one of the site's own. */
const own = (['uz', 'ru', 'en'] as const).find(l => l === subject)
async function openQuestion(q?: number, x?: BuilderExercise) {
  // Questions written with no exercise start one, and the next ones join it.
  let into = x
  await overlay.create(QuestionModal).open({
    id: q, lang: own, place: into && nameOf(into), room: LESSON_PROBLEMS_MAX - idsOf(x).length,
    keep: async (body) => {
      if (q) return send(`/api/admin/questions/${q}`, 'PUT', { ...body })
      const before = new Set(exercises.value.map(e => e.id))
      const done = await send(`/api/admin/lessons/${id}/questions`, 'POST', { questions: [body], exerciseId: into?.id })
      if (done && !into && kind === 'lesson') into = exercises.value.find(e => !before.has(e.id))
      return done
    }
  }).result
}
async function askAi(x?: BuilderExercise) {
  const n = await overlay.create(AiQuestions).open({ at: `/api/admin/lessons/${id}`, exerciseId: x?.id, ready: data.value!.ai, room: LESSON_PROBLEMS_MAX - idsOf(x).length }).result
  if (n) await refresh()
}

/** Practice AI drafts; the ticked ones are added after the lesson's own exercises. */
async function draftGames() {
  const n = await overlay.create(AiExercises).open({ lessonId: id, subject, ready: data.value!.ai, room: EXERCISES_MAX - exercises.value.length, add: list => addExercises(list.map(game => ({ form: 'game' as const, game }))) }).result
  if (n) {
    if (isTaughtLang(subject)) await refreshWords()
    ok(`${plural(n, 'exercise')} added. Try ${n === 1 ? 'it' : 'them'} on the phone.`)
  }
}
const GAMES: Record<ExerciseKind, { type: Activity['type'], label: string, description: string }> = {
  words: { type: 'words', label: 'Word practice', description: 'Meaning, listening, gaps and writing' },
  sentences: { type: 'sentences', label: 'Sentences', description: 'Put in order, fill in and write down' },
  games: { type: 'maths', label: 'Number practice', description: 'New numbers every time' },
  match: { type: 'match', label: 'Match pairs', description: 'A term and its meaning, a cause and its effect' },
  groups: { type: 'groups', label: 'Classify', description: 'Two or three groups to tell apart' }
}
const exerciseMenu = computed((): DropdownMenuItem[][] => [
  [
    { type: 'label', label: 'Questions' },
    { label: 'Write questions', description: 'Choices, blanks, matching, writing and more', icon: FORM_ICONS.quiz, onSelect: () => { openQuestion() } },
    { label: 'Questions with AI', description: 'From the lesson, a topic or a text', icon: 'i-lucide-sparkles', onSelect: () => { askAi() } },
    { label: 'Reading', description: 'A text and questions about it', icon: FORM_ICONS.reading, onSelect: () => { editSettings('reading') } },
    { label: 'Listening', description: 'A recording and questions about it', icon: FORM_ICONS.listening, onSelect: () => { editSettings('listening') } }
  ],
  [
    { type: 'label', label: 'Practice' },
    ...exerciseKinds(subject).filter(k => k !== 'games' || subject !== 'general').map(k => ({ label: GAMES[k].label, description: GAMES[k].description, icon: ACTIVITY_ICONS[GAMES[k].type], onSelect: () => { editGame(GAMES[k].type) } })),
    { label: 'Practice with AI', description: 'From the lesson, a topic or a text', icon: 'i-lucide-sparkles', onSelect: () => { draftGames() } }
  ]
])
const reported = computed(() => Object.keys(data.value!.reports).length)

// ---------- Preview ----------
const preview = computed({ get: () => route.query.view === 'preview', set: (v) => { navigateTo({ query: { view: v ? 'preview' : undefined } }, { replace: true }) } })
const part = ref<string | null>(null)
const phone = useTemplateRef('phone')
function play(p: string | null) {
  part.value = p
  if (preview.value) phone.value?.open(p)
  else preview.value = true
}
const nameOf = (x: BuilderExercise) => x.title?.uz || (x.game ? activityName(x.game) : x.name)
const parts = computed((): { id: string | null, icon: string, label: string, hint: string }[] => [
  { id: null, icon: 'i-lucide-play', label: 'From the start', hint: '' },
  ...data.value!.shown.filter(b => b.kind !== 'words').map(b => ({ id: `block-${b.id}`, icon: blockLook(b.kind).icon, label: ('title' in b && b.title) || blockLook(b.kind).name, hint: 'Lecture' })),
  ...(data.value!.words.length ? [{ id: 'words', icon: 'i-lucide-languages', label: plural(data.value!.words.length, 'word'), hint: 'Vocabulary' }] : []),
  ...(kind === 'review' ? [{ id: 'games', icon: 'i-lucide-list-checks', label: 'Exercises of the unit', hint: 'Review' }] : []),
  ...exercises.value.filter(x => !x.gap).map(x => ({ id: `exercise-${x.id}`, icon: x.game ? ACTIVITY_ICONS[x.game.type] : FORM_ICONS[x.form], label: nameOf(x), hint: x.form === 'game' ? 'Practice' : plural(x.questionIds.length, 'question') })),
  ...(kind === 'test' ? ids.value : []).flatMap((q, i) => (data.value!.questions[q] ? [{ id: `question-${q}`, icon: TYPE_ICONS[data.value!.questions[q]!.type], label: oneLine(data.value!.questions[q]!.stem), hint: `Question ${i + 1}` }] : []))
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
  const x = exercises.value.find(e => e.questionIds.includes(q))
  if (q && (x || ids.value.includes(q))) openQuestion(q, x)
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
                v-if="kind !== 'review'"
                :label="kind === 'test' ? 'Time limit' : 'About how long'"
                :hint="kind === 'test' ? undefined : 'Optional'"
              >
                <UInputNumber
                  v-model="form.minutes"
                  :min="1"
                  :max="kind === 'test' ? 180 : 600"
                  :format-options="{ style: 'unit', unit: 'minute', unitDisplay: 'long' }"
                  locale="en"
                  placeholder="–"
                  class="w-44"
                  data-testid="lesson-minutes"
                />
              </UFormField>
              <UFormField
                label="Opens"
                hint="Optional"
              >
                <UInput
                  v-model="form.opensAt"
                  type="datetime-local"
                  class="w-52"
                  data-testid="opens-at"
                />
              </UFormField>
              <UFormField
                v-if="kind !== 'review'"
                label="Due"
                hint="Optional"
              >
                <UInput
                  v-model="form.dueAt"
                  type="datetime-local"
                  class="w-52"
                  data-testid="due-at"
                />
              </UFormField>
            </div>
            <p
              v-if="form.opensAt || form.dueAt"
              class="-mt-2 text-sm text-muted"
            >
              Times are {{ zone }}. Before it opens learners see the day on the path; work sent after the due date counts and is marked “late”.
            </p>
            <div class="flex flex-wrap items-end gap-x-8 gap-y-4">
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
                Nothing to write here: it picks exercises and questions of this unit’s lessons, new ones each time.
              </p>
            </div>
            <ul class="space-y-2.5 text-sm">
              <li
                v-for="m in data!.mates.filter(x => x.kind === 'lesson')"
                :key="m.id"
                class="flex items-center gap-2.5"
              >
                <UIcon
                  :name="m.exercises ? 'i-lucide-check' : 'i-lucide-minus'"
                  class="size-5"
                  :class="m.exercises ? 'text-success' : 'text-dimmed'"
                />
                <NuxtLink
                  :to="`/admin/lessons/${m.id}`"
                  class="font-medium text-highlighted hover:text-primary hover:underline"
                >{{ m.title.uz }}</NuxtLink>
                <span class="text-muted">{{ m.exercises ? plural(m.exercises, 'exercise') : 'no exercises yet' }}</span>
              </li>
            </ul>
          </section>

          <!-- A test's questions, or what a lesson holds -->
          <template v-else>
            <div class="pt-3">
              <h2 class="text-lg font-bold text-highlighted">
                {{ kind === 'test' ? 'Questions' : 'What is in it' }}
              </h2>
              <p class="text-sm text-muted">
                {{ kind === 'test' ? 'Asked in this order. Answers show when the test is finished.' : 'Learners go through the blocks first, then the words, then the exercises. The lesson is done once every exercise is passed.' }}
              </p>
            </div>
            <NuxtLink
              v-if="reported"
              :to="{ path: '/admin/courses', query: { tab: 'reports', lesson: id } }"
              class="flex items-center gap-2.5 rounded-2xl border border-error/40 bg-error/8 px-4 py-3 text-sm font-medium text-highlighted hover:border-error"
              data-testid="lesson-reports"
            >
              <UIcon
                name="i-lucide-flag"
                class="size-5 shrink-0 text-error"
              />Learners reported a mistake in {{ plural(reported, 'question') }}.
              <span class="ms-auto text-primary">Look</span>
            </NuxtLink>

            <section
              v-if="kind === 'test'"
              class="rounded-2xl border border-default bg-default"
            >
              <BuilderQuestionList
                :ids="ids"
                :questions="data!.questions"
                :reports="data!.reports"
                :locked="locked"
                @open="q => openQuestion(q)"
                @order="list => orderIds(list)"
                @drop="dropQuestion"
                @ai="askAi()"
              />
            </section>
            <template v-else>
              <template
                v-for="(it, i) in items"
                :key="it.key"
              >
                <BuilderBlockCard
                  v-if="'block' in it"
                  :kind="it.block.data.kind"
                  :data="it.block.data"
                  :shown="it.shown"
                  :first="i === 0"
                  :last="i === items.length - 1"
                  :locked="locked"
                  :subject="subject"
                  :ai="data!.ai"
                  :media="data!.media"
                  :asks="asks"
                  :save="d => saveBlock(it.block.id, d)"
                  :data-testid="`block-${it.block.id}`"
                  @move="d => move(i, d)"
                  @remove="removeBlock(it.block)"
                  @changed="v => mark(it.key, v)"
                />
                <BuilderExerciseCard
                  v-else
                  :exercise="it.exercise"
                  :first="i === 0"
                  :last="i === items.length - 1"
                  :locked="locked"
                  :questions="data!.questions"
                  :reports="data!.reports"
                  :words="wordFaces(it.exercise.game)"
                  :lang="isTaughtLang(subject) ? subject : undefined"
                  @try="play(it.key)"
                  @move="d => move(i, d)"
                  @settings="editSettings(it.exercise.form, it.exercise)"
                  @game="editGame(it.exercise.game!.type, it.exercise)"
                  @copy="copyExercise(it.exercise)"
                  @remove="removeExercise(it.exercise)"
                  @question="q => openQuestion(q, it.exercise)"
                  @order="list => orderIds(list, it.exercise)"
                  @drop="dropQuestion"
                  @ai="askAi(it.exercise)"
                />
              </template>
              <BuilderBlockCard
                v-for="n in fresh"
                :key="`new-${n.key}`"
                :kind="n.kind"
                :locked="locked"
                :subject="subject"
                :ai="data!.ai"
                :media="data!.media"
                :asks="asks"
                :save="addBlock"
                data-testid="new-block"
                @cancel="fresh = fresh.filter(x => x.key !== n.key)"
                @changed="v => mark(`new-${n.key}`, v)"
              />
              <p
                v-if="!items.length && !fresh.length"
                class="rounded-2xl border border-dashed border-accented px-4 py-8 text-center text-sm text-muted"
              >
                Nothing here yet. Start with a text, a video or some questions.
              </p>
              <div class="flex flex-wrap items-center gap-2">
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
                <UDropdownMenu
                  :items="exerciseMenu"
                  :content="{ align: 'start' }"
                  :ui="{ content: 'w-84' }"
                >
                  <UButton
                    icon="i-lucide-plus"
                    label="Add exercise"
                    trailing-icon="i-lucide-chevron-down"
                    color="neutral"
                    variant="outline"
                    :disabled="locked || full"
                    data-testid="add-exercise"
                  />
                </UDropdownMenu>
                <p
                  v-if="full"
                  class="text-sm text-muted"
                >
                  A lesson holds {{ EXERCISES_MAX }} exercises.
                </p>
              </div>
            </template>
          </template>
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
