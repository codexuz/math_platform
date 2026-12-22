<script setup lang="ts">
/**
 * The course generator: say what the level should teach, get a plan of units and lessons, change
 * it, then have the lessons written. Everything arrives as drafts.
 */
const props = defineProps<{ courseId: number, subject: CourseSubject, levels: BuilderLevel[], levelId: number, /** An AI provider is set up. */ ready: boolean }>()
const emit = defineEmits<{ close: [{ unitId: number, levelId: number } | null] }>()
const { fail } = useAdminToast()
const ask = reactive({ about: '', units: 3, lessons: 4, review: true, test: true })
const plan = ref<{ emoji: string, title: Loc3, steps: { kind: StepKind, title: Loc3, summary: Localized | null }[] }[] | null>(null)
const write = reactive({ on: true, lecture: true, exercises: true, questions: 3, testQuestions: 8 })
const level = ref(props.levelId)
const levelItems = props.levels.map(l => ({ label: l.title.uz, value: l.id }))
const lang = ref<Lang3>('uz')
const LANG_ITEMS = [{ value: 'uz' as const, name: 'Uzbek', filled: true }, { value: 'ru' as const, name: 'Russian', filled: true }, { value: 'en' as const, name: 'English', filled: true }]

const busy = ref(false)
async function makePlan() {
  busy.value = true
  const r = await $fetch<{ units: { emoji: string, title: Localized, steps: { kind: StepKind, title: Localized, summary: Localized | null }[] }[] }>('/api/admin/ai/outline', { method: 'POST', body: { ...ask, levelId: level.value } }).catch(fail)
  busy.value = false
  if (r) plan.value = r.units.map(u => ({ emoji: u.emoji, title: loc3(u.title), steps: u.steps.map(s => ({ ...s, title: loc3(s.title) })) }))
}
const good = computed(() => !!plan.value?.length && plan.value.every(u => u.title.uz.trim() && u.steps.every(s => s.title.uz.trim())))
const counts = computed(() => {
  const steps = plan.value?.flatMap(u => u.steps) ?? []
  return { units: plan.value?.length ?? 0, lessons: steps.filter(s => s.kind === 'lesson').length }
})
async function build() {
  busy.value = true
  const r = await $fetch<{ unitId: number, steps: number, jobId: number | null }>('/api/admin/ai/build', { method: 'POST', body: {
    courseId: props.courseId, levelId: level.value,
    units: plan.value!.map(u => ({ emoji: u.emoji, title: locOut(u.title), steps: u.steps.map(s => ({ kind: s.kind, title: locOut(s.title), summary: s.summary })) })),
    write: write.on ? { lecture: write.lecture, exercises: write.exercises && props.subject !== 'exam', questions: write.questions, testQuestions: write.testQuestions, instructions: ask.about } : null
  } }).catch(fail)
  busy.value = false
  if (r) emit('close', { unitId: r.unitId, levelId: level.value })
}
const EXAMPLES: Record<CourseSubject, string> = {
  maths: 'Addition and subtraction up to 20, then word problems from everyday life',
  en: 'First words and greetings for children who have never learned English',
  de: 'Family, home and food with der, die, das',
  zh: 'Greetings, numbers and family with pinyin',
  exam: 'Fractions, percentages and logic puzzles as in the entrance exams'
}
</script>

<template>
  <UModal
    :title="plan ? 'Check the plan' : 'Generate with AI'"
    :description="plan ? 'Rename or remove what you like. Learners see nothing until you show it.' : 'AI plans units and lessons first. You see the plan before anything is added.'"
    :dismissible="!busy"
    :close="{ onClick: () => emit('close', null) }"
    :ui="{ content: 'sm:max-w-2xl' }"
  >
    <template #body>
      <div
        v-if="!ready"
        class="space-y-4"
      >
        <p>AI is off. Choose a provider and enter its key first.</p>
        <UButton
          label="Set up AI"
          to="/admin/ai"
          icon="i-lucide-settings"
        />
      </div>

      <div
        v-else-if="!plan"
        class="space-y-5"
      >
        <UFormField
          label="What should it teach?"
          help="Topics, age, a textbook’s table of contents: the more you say, the closer it fits."
        >
          <UTextarea
            v-model="ask.about"
            :rows="4"
            autoresize
            :placeholder="EXAMPLES[subject]"
            :maxlength="2000"
            class="w-full"
            data-testid="ai-about"
          />
        </UFormField>
        <div class="flex flex-wrap gap-x-6 gap-y-4">
          <UFormField label="Level">
            <USelect
              v-model="level"
              :items="levelItems"
              class="w-52"
            />
          </UFormField>
          <UFormField label="Units">
            <UInputNumber
              v-model="ask.units"
              :min="1"
              :max="8"
              class="w-28"
              data-testid="ai-units"
            />
          </UFormField>
          <UFormField label="Lessons in each">
            <UInputNumber
              v-model="ask.lessons"
              :min="1"
              :max="8"
              class="w-28"
              data-testid="ai-lessons"
            />
          </UFormField>
        </div>
        <div class="flex flex-wrap gap-x-8 gap-y-3">
          <USwitch
            v-model="ask.review"
            label="End each unit with a review"
          />
          <USwitch
            v-model="ask.test"
            label="End each unit with a test"
          />
        </div>
      </div>

      <div
        v-else
        class="space-y-5"
      >
        <div class="flex justify-end">
          <BuilderLangs
            v-model="lang"
            :items="LANG_ITEMS"
            label="Names"
          />
        </div>
        <ol class="space-y-4">
          <li
            v-for="(u, i) in plan"
            :key="i"
            class="rounded-xl border border-default p-3"
            :data-testid="`plan-unit-${i}`"
          >
            <div class="flex items-center gap-2">
              <BuilderEmojiInput v-model="u.emoji" />
              <UInput
                v-model="u.title[lang]"
                :aria-label="`Unit ${i + 1}`"
                class="flex-1 font-semibold"
              />
              <UButton
                icon="i-lucide-x"
                color="neutral"
                variant="ghost"
                aria-label="Remove unit"
                @click="plan!.splice(i, 1)"
              />
            </div>
            <ul class="mt-2 space-y-1.5 ps-12">
              <li
                v-for="(s, k) in u.steps"
                :key="k"
                class="flex items-center gap-2"
              >
                <UInput
                  v-if="s.kind === 'lesson'"
                  v-model="s.title[lang]"
                  :aria-label="`Lesson ${k + 1}`"
                  size="sm"
                  class="flex-1"
                />
                <span
                  v-else
                  class="flex flex-1 items-center gap-2 px-2.5 text-sm text-muted"
                ><UIcon
                  :name="s.kind === 'test' ? 'i-lucide-clipboard-check' : 'i-lucide-trophy'"
                  class="size-4"
                />{{ s.title[lang] || s.title.uz }}</span>
                <UButton
                  icon="i-lucide-x"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  aria-label="Remove"
                  @click="u.steps.splice(k, 1)"
                />
              </li>
            </ul>
          </li>
        </ol>
        <div class="space-y-3 rounded-xl bg-elevated/50 p-4">
          <USwitch
            v-model="write.on"
            label="Write the lessons too"
            description="It goes on in the background; you can keep working or close the page."
            data-testid="ai-write"
          />
          <div
            v-if="write.on"
            class="flex flex-wrap items-end gap-x-6 gap-y-3"
          >
            <UCheckbox
              v-model="write.lecture"
              label="Lecture"
            />
            <UCheckbox
              v-if="subject !== 'exam'"
              v-model="write.exercises"
              label="Exercises"
            />
            <UFormField label="Problems per lesson">
              <UInputNumber
                v-model="write.questions"
                :min="0"
                :max="10"
                class="w-28"
              />
            </UFormField>
            <UFormField label="Questions per test">
              <UInputNumber
                v-model="write.testQuestions"
                :min="0"
                :max="20"
                class="w-28"
              />
            </UFormField>
          </div>
        </div>
      </div>
    </template>
    <template
      v-if="ready"
      #footer
    >
      <UButton
        v-if="plan"
        label="Start over"
        color="neutral"
        variant="ghost"
        :disabled="busy"
        @click="plan = null"
      />
      <div class="ms-auto flex gap-2">
        <UButton
          label="Cancel"
          color="neutral"
          variant="ghost"
          :disabled="busy"
          @click="emit('close', null)"
        />
        <UButton
          v-if="!plan"
          icon="i-lucide-sparkles"
          :label="busy ? 'Planning…' : 'Make a plan'"
          :loading="busy"
          :disabled="!ask.about.trim()"
          data-testid="ai-plan"
          @click="makePlan"
        />
        <UButton
          v-else
          :label="`Add ${counts.units} ${counts.units === 1 ? 'unit' : 'units'}, ${counts.lessons} ${counts.lessons === 1 ? 'lesson' : 'lessons'}`"
          :loading="busy"
          :disabled="!good"
          data-testid="ai-build"
          @click="build"
        />
      </div>
    </template>
  </UModal>
</template>
