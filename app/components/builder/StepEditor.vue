<script setup lang="ts">
/**
 * One step of a unit, open for editing: a lesson with its lecture, games and problems; a review;
 * or a timed test. Everything saves as it is typed. A part that is not finished yet (a video
 * without a file) is left out of what is saved and says so on its card.
 */
interface Loaded { lesson: { id: number, kind: StepKind, title: Localized, summary: Localized | null, status: 'draft' | 'published', premium: boolean, questionIds: number[], testQuestionIds: number[], testMinutes: number }, activities: Activity[], blocks: { id: number, data: BlockData }[], media: Record<number, MediaItem>, questions: Record<number, QuestionBrief> }
const props = defineProps<{ step: BuilderStep }>()
const b = useBuilder()
const id = props.step.id
const { data } = await useFetch<Loaded>(`/api/admin/lessons/${id}`, { key: `builder-step-${id}`, getCachedData: freshData })
const kind = props.step.kind
const subject = computed(() => b.data.value.course.subject)
resetFormKeys()
const l = data.value!.lesson
const title = ref(loc3(l.title))
const summary = ref(loc3(l.summary))
const status = ref(l.status)
const premium = ref(l.premium)
const minutes = ref(l.testMinutes)
const questionIds = ref([...l.questionIds])
const testQuestionIds = ref([...l.testQuestionIds])
const blocks = ref<BlockItem[]>(data.value!.blocks.map(x => ({ key: formKey(), id: x.id, data: blockForm(x.data) })))
const activities = ref<ActivityItem[]>(data.value!.activities.map(activityItem))
const media = ref({ ...data.value!.media })
const questions = ref({ ...data.value!.questions })

// ---------- Saving ----------
useAutosave(() => {
  if (!title.value.uz.trim()) return null
  return {
    title: locOut(title.value), summary: locOpt(summary.value), status: status.value, premium: premium.value,
    ...(kind === 'lesson'
      ? {
          questionIds: questionIds.value,
          activities: activities.value.flatMap(a => (activityGap(a.data) ? [] : [activityOut(a.data)])),
          blocks: blocks.value.flatMap((x) => {
            const out = blockOut(x.data)
            return 'data' in out ? [{ ...(x.id ? { id: x.id } : {}), data: out.data }] : []
          })
        }
      : {}),
    ...(kind === 'test' ? { testQuestionIds: testQuestionIds.value, testMinutes: minutes.value } : {})
  }
}, async (body) => {
  const sent = blocks.value.filter(x => 'data' in blockOut(x.data))
  const r = await $fetch<{ blockIds?: number[], status: 'draft' | 'published', gap: string | null }>(`/api/admin/lessons/${id}`, { method: 'PUT', body })
  r.blockIds?.forEach((blockId, i) => { if (sent[i]) sent[i]!.id = blockId })
  if (status.value === 'published' && r.status === 'draft') {
    status.value = 'draft'
    b.ok(`Back to a draft: ${r.gap}`)
  }
  await b.refresh()
})
watch(title, (v) => {
  const s = b.data.value.steps.find(x => x.id === id)
  if (s) s.title = { ...v }
}, { deep: true })

// ---------- Publishing ----------
/** What the step would hold if it were saved now. */
const now = computed<StepContent>(() => {
  const saved = blocks.value.filter(x => 'data' in blockOut(x.data))
  const videos = saved.filter(x => x.data.kind === 'video').length
  return { kind, videos, notes: saved.length - videos, activities: activities.value.filter(a => !activityGap(a.data)).length, problems: questionIds.value.length, tests: testQuestionIds.value.length }
})
const gap = computed(() => stepGap(now.value, b.stepsOf(props.step.unitId)))
const drafts = computed(() => (kind === 'test' ? testQuestionIds.value : questionIds.value).filter(q => questions.value[q]?.status === 'draft').length)
const isPublished = computed({ get: () => status.value === 'published', set: (v) => { status.value = v ? 'published' : 'draft' } })
watch(status, (v) => {
  // The server publishes its draft questions with it.
  if (v === 'published') for (const q of [...questionIds.value, ...testQuestionIds.value]) if (questions.value[q]) questions.value[q]!.status = 'published'
})

const found = (rows: QuestionBrief[]) => { for (const r of rows) questions.value[r.id] = r }
async function lookup(ids: number[]) {
  const unknown = ids.filter(n => !questions.value[n])
  if (!unknown.length) return
  try {
    const r = await $fetch<{ items: QuestionBrief[] }>('/api/admin/questions', { query: { ids: unknown.join(','), pageSize: 100 } })
    found(r.items)
  } catch (e) {
    b.fail(e)
  }
}

const trying = ref(false)
const aiOpen = ref(false)
const KIND_HINTS: Record<StepKind, string> = {
  lesson: 'Learners read or watch the lecture, play the games, then solve the problems. Use the parts you need.',
  review: 'Nothing to write: it repeats games and problems from this unit’s lessons, picked anew each time.',
  test: 'A timed test. Answers are shown only when it is finished.'
}
const titleInput = useTemplateRef<HTMLInputElement>('titleInput')
// A step that was just added is named first.
onMounted(() => { if (['Yangi dars'].includes(title.value.uz)) titleInput.value?.select() })
</script>

<template>
  <div
    class="space-y-5"
    data-testid="step-editor"
  >
    <header class="space-y-4 rounded-2xl border border-default bg-default p-4 sm:p-6">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-3">
        <p class="flex-1 text-sm font-semibold text-muted">
          {{ STEP_NAMES[kind] }}
        </p>
        <UButton
          v-if="kind !== 'review' && b.data.value.ai"
          icon="i-lucide-sparkles"
          label="Write with AI"
          color="primary"
          variant="soft"
          data-testid="ai-step"
          @click="aiOpen = true"
        />
        <USwitch
          v-model="isPublished"
          :disabled="!isPublished && !!gap"
          label="Published"
          data-testid="publish-step"
        />
      </div>
      <input
        ref="titleInput"
        v-model="title[b.lang.value]"
        type="text"
        maxlength="160"
        :placeholder="b.lang.value === 'uz' ? 'Name' : title.uz"
        aria-label="Name"
        class="w-full rounded-lg border-b-2 border-transparent bg-transparent text-2xl font-bold text-highlighted placeholder:text-dimmed hover:border-default focus:border-primary focus:outline-none"
        data-testid="step-title"
      >
      <p
        v-if="!title.uz.trim()"
        class="text-sm text-error"
      >
        Needs a name in Uzbek to be saved.
      </p>
      <p class="max-w-prose text-sm text-muted">
        {{ KIND_HINTS[kind] }}
      </p>
      <p
        v-if="gap"
        class="flex items-start gap-2 text-sm font-medium text-orange-700 dark:text-orange-300"
        data-testid="step-gap"
      >
        <UIcon
          name="i-lucide-circle-alert"
          class="mt-0.5 size-4 shrink-0"
        />Before publishing: {{ gap }}
      </p>
      <p
        v-else-if="status === 'draft' && drafts"
        class="text-sm text-muted"
      >
        Publishing also publishes {{ drafts === 1 ? 'its draft question' : `its ${drafts} draft questions` }}. Check {{ drafts === 1 ? 'it' : 'them' }} first.
      </p>
    </header>

    <template v-if="kind === 'lesson'">
      <BuilderLecture
        v-model="blocks"
        :media="media"
        :questions="questions"
        @media="m => { media[m.id] = m }"
        @lookup="lookup"
      />
      <BuilderExercises
        v-if="subject !== 'exam' || activities.length"
        v-model="activities"
        @try="trying = true"
      />
      <BuilderQuestions
        v-model="questionIds"
        title="Problems"
        hint="Questions with a solution shown after each answer."
        :questions="questions"
        @found="found"
      />
      <BuilderPanel title="More">
        <BuilderLocField
          v-model="summary"
          label="What it teaches"
          hint="One sentence, shown when a learner opens the lesson. AI also writes by it."
          multiline
          :maxlength="600"
          testid="step-summary"
        />
        <USwitch
          v-model="premium"
          label="Premium lesson"
          description="Only learners with a subscription can open it."
        />
      </BuilderPanel>
    </template>

    <BuilderPanel
      v-else-if="kind === 'review'"
      title="What it repeats"
    >
      <ul class="space-y-2 text-sm">
        <li
          v-for="s in b.stepsOf(step.unitId).filter(x => x.kind === 'lesson')"
          :key="s.id"
          class="flex items-center gap-2"
        >
          <UIcon
            :name="s.activities || s.problems ? 'i-lucide-check' : 'i-lucide-minus'"
            :class="s.activities || s.problems ? 'text-success' : 'text-dimmed'"
            class="size-4"
          />
          <span class="text-highlighted">{{ b.name(s.title) }}</span>
          <span
            v-if="!(s.activities || s.problems)"
            class="text-muted"
          >has no exercises yet</span>
        </li>
      </ul>
      <UButton
        v-if="!gap && b.stepsOf(step.unitId).some(s => s.activities)"
        icon="i-lucide-play"
        label="Try it"
        color="neutral"
        variant="outline"
        data-testid="try"
        @click="trying = true"
      />
    </BuilderPanel>

    <template v-else>
      <BuilderQuestions
        v-model="testQuestionIds"
        title="Questions"
        hint="Asked in this order."
        :questions="questions"
        @found="found"
      >
        <UFormField label="Time limit">
          <UInputNumber
            v-model="minutes"
            :min="1"
            :max="180"
            :format-options="{ style: 'unit', unit: 'minute', unitDisplay: 'long' }"
            class="w-44"
            data-testid="test-minutes"
          />
        </UFormField>
      </BuilderQuestions>
      <BuilderPanel title="More">
        <USwitch
          v-model="premium"
          label="Premium test"
          description="Only learners with a subscription can open it."
        />
      </BuilderPanel>
    </template>

    <BuilderTryIt
      v-model:open="trying"
      :step-id="id"
      :activities="activities.flatMap(a => (activityGap(a.data) ? [] : [activityOut(a.data)]))"
    />
    <BuilderAiStep
      v-model:open="aiOpen"
      :step="step"
    />
  </div>
</template>
