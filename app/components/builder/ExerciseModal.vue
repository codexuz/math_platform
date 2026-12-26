<script setup lang="ts">
/**
 * What an exercise is about and its rules: the reading text or the recording, how many tries, what
 * passes, how long, when answers show and who marks written work.
 */
const props = defineProps<{ form: ExerciseForm, exercise?: BuilderExercise, /** One of its questions is written work. */ written?: boolean, save: (x: { title: Localized | null, instructions: Localized | null, material: ExerciseMaterial | null, settings: ExerciseSettings }) => Promise<boolean> }>()
const emit = defineEmits<{ close: [] }>()
const x = props.exercise
const m = x?.material
const draft = ref({
  title: loc3(x?.title), instructions: loc3(x?.instructions),
  textTitle: loc3(m?.title), passage: loc3(m?.passage), audio: m?.audio ?? '', transcript: m?.transcript ?? '', plays: m?.plays ?? 0, showTranscript: m?.showTranscript ?? true
})
const rules = ref<ExerciseSettings>({ ...(props.form === 'game' ? GAME_SETTINGS : DEFAULT_SETTINGS), ...x?.settings })
const lang = ref<Lang3>('uz')
const picker = ref(false)
const total = x?.questionIds.length ?? 0

/** A limit that can be off: a switch, and a number once it is on. */
const limit = (key: 'tries' | 'minutes' | 'pick', start: number) => computed({ get: () => rules.value[key] !== null, set: (on) => { rules.value[key] = on ? start : null } })
const tries = limit('tries', 3)
const timed = limit('minutes', 10)
const picked = limit('pick', Math.max(1, Math.min(10, total - 1)))

const ANSWERS: { value: AnswerTime, label: string, description: string }[] = [
  { value: 'each', label: 'After each question', description: 'Right or wrong at once, with the solution. Best for practice.' },
  { value: 'end', label: 'When the try is finished', description: 'The learner answers everything first and then looks through it.' },
  { value: 'due', label: 'After the due date', description: 'So answers cannot be passed on. Without a due date they show at the end.' },
  { value: 'never', label: 'Never', description: 'The learner sees the result only.' }
]
const MARKING: { value: Marker, label: string, description: string }[] = [
  { value: 'teacher', label: 'You', description: 'Written answers wait under “To check”.' },
  { value: 'suggest', label: 'You, with a suggestion from AI', description: 'AI proposes a mark and a comment. Learners see them once you accept.' },
  { value: 'ai', label: 'AI', description: 'Marked in a minute. You can still change the mark.' }
]
const SKILL_ITEMS: { value: QuizSkill, label: string }[] = [{ value: 'general', label: 'In general' }, { value: 'grammar', label: 'Grammar' }, { value: 'vocabulary', label: 'Vocabulary' }]
const skill = computed({ get: () => rules.value.skill ?? 'general', set: (v) => { rules.value.skill = v } })
const gap = computed(() => (props.form === 'reading' && !draft.value.passage.uz.trim() ? 'Write the reading text in Uzbek, or in the language you teach.' : props.form === 'listening' && !draft.value.audio ? 'Upload the recording.' : null))
const busy = ref(false)
async function done() {
  busy.value = true
  const f = draft.value
  const kept = await props.save({
    title: locOpt(f.title), instructions: locOpt(f.instructions), settings: rules.value,
    material: props.form === 'reading' || props.form === 'listening'
      ? { title: locOpt(f.textTitle), passage: props.form === 'reading' ? locOpt(f.passage) : null, audio: props.form === 'listening' ? f.audio || null : null, transcript: props.form === 'listening' ? f.transcript.trim() || null : null, plays: f.plays, showTranscript: f.showTranscript }
      : null
  })
  busy.value = false
  if (kept) emit('close')
}
const TITLES: Record<ExerciseForm, string> = { quiz: 'exercise', reading: 'reading exercise', listening: 'listening exercise', game: 'practice' }
</script>

<template>
  <UModal
    :title="x ? `Settings of this ${TITLES[props.form]}` : `New ${TITLES[props.form]}`"
    :description="props.form === 'reading' ? 'Learners read the text and answer questions about it.' : props.form === 'listening' ? 'Learners listen to the recording and answer questions about it.' : undefined"
    :dismissible="false"
    :close="{ onClick: () => emit('close') }"
    :ui="{ content: 'sm:max-w-2xl', body: 'space-y-6', footer: 'justify-end' }"
  >
    <template #body>
      <section
        v-if="props.form === 'reading'"
        class="space-y-4"
      >
        <BuilderLocField
          v-model="draft.textTitle"
          label="Title of the text"
          :maxlength="160"
          testid="text-title"
        />
        <div>
          <div class="mb-1.5 flex items-center justify-between gap-3">
            <span class="text-sm font-medium text-highlighted">Text</span>
            <BuilderLangs
              v-model="lang"
              :items="langChips(draft.passage)"
              label="Text"
            />
          </div>
          <AdminTextField
            :key="lang"
            v-model="draft.passage[lang]"
            multiline
            :rows="9"
            :placeholder="lang === 'uz' ? 'In a language course write it here in that language: everyone reads the same text.' : draft.passage.uz"
            testid="passage-text"
          />
        </div>
      </section>

      <section
        v-if="props.form === 'listening'"
        class="space-y-4"
      >
        <UFormField label="Recording">
          <div class="flex flex-wrap items-center gap-3">
            <audio
              v-if="draft.audio"
              :key="draft.audio"
              :src="draft.audio"
              controls
              class="min-w-52 flex-1"
            />
            <UButton
              :label="draft.audio ? 'Change' : 'Upload or choose'"
              icon="i-lucide-audio-lines"
              color="neutral"
              variant="outline"
              data-testid="pick-audio"
              @click="picker = true"
            />
          </div>
        </UFormField>
        <div class="flex flex-wrap items-end gap-x-8 gap-y-4">
          <UFormField label="How many times it may play">
            <USelect
              v-model="draft.plays"
              :items="[{ label: 'As often as they like', value: 0 }, { label: 'Once', value: 1 }, { label: 'Twice', value: 2 }, { label: '3 times', value: 3 }, { label: '5 times', value: 5 }]"
              class="w-52"
              data-testid="plays"
            />
          </UFormField>
          <USwitch
            v-model="draft.showTranscript"
            label="Show its text with the answers"
          />
        </div>
        <UFormField
          label="Its text"
          hint="Optional"
          help="AI writes questions from it."
        >
          <UTextarea
            v-model="draft.transcript"
            :rows="4"
            :maxrows="14"
            autoresize
            :maxlength="10000"
            class="w-full"
            data-testid="transcript"
          />
        </UFormField>
        <AdminMediaPicker
          v-model:open="picker"
          kind="audio"
          @pick="a => { draft.audio = a.url }"
        />
      </section>

      <section class="space-y-4">
        <BuilderLocField
          v-model="draft.title"
          label="Name"
          :placeholder="x?.name"
          hint="Optional. Without one learners see what kind of exercise it is."
          :maxlength="120"
          testid="exercise-title"
        />
        <BuilderLocField
          v-model="draft.instructions"
          label="Instructions"
          multiline
          :maxlength="1000"
          testid="exercise-instructions"
        />
        <UFormField
          v-if="props.form === 'quiz'"
          label="What it practises"
          help="For the course's results by skill."
        >
          <URadioGroup
            v-model="skill"
            :items="SKILL_ITEMS"
            orientation="horizontal"
            data-testid="rule-skill"
          />
        </UFormField>
      </section>

      <section class="space-y-5 border-t border-default pt-5">
        <UFormField
          :label="rules.pass ? `Passes at ${rules.pass}%` : 'Passes by finishing it'"
          help="The lesson is done once every exercise is passed."
        >
          <USlider
            v-model="rules.pass"
            :min="0"
            :max="100"
            :step="5"
            class="max-w-sm pt-2"
            aria-label="Percent that passes"
            data-testid="rule-pass"
          />
        </UFormField>
        <div class="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          <div class="space-y-2">
            <USwitch
              v-model="tries"
              label="Limit the tries"
              data-testid="rule-tries"
            />
            <UInputNumber
              v-if="tries"
              v-model="rules.tries"
              :min="1"
              :max="50"
              aria-label="Tries"
              class="w-32"
              data-testid="tries"
            />
          </div>
          <template v-if="props.form !== 'game'">
            <div class="space-y-2">
              <USwitch
                v-model="timed"
                label="Time limit"
                data-testid="rule-time"
              />
              <UInputNumber
                v-if="timed"
                v-model="rules.minutes"
                :min="1"
                :max="180"
                :format-options="{ style: 'unit', unit: 'minute', unitDisplay: 'long' }"
                locale="en"
                aria-label="Minutes"
                class="w-40"
                data-testid="minutes"
              />
            </div>
            <div class="space-y-2">
              <USwitch
                v-model="picked"
                label="Ask only some of the questions"
                description="Others each time."
                data-testid="rule-pick"
              />
              <UInputNumber
                v-if="picked"
                v-model="rules.pick"
                :min="1"
                :max="LESSON_PROBLEMS_MAX"
                aria-label="Questions in a try"
                class="w-32"
              />
            </div>
            <USwitch
              v-model="rules.partial"
              label="Marks for a partly right answer"
            />
            <USwitch
              v-model="rules.shuffleQuestions"
              label="Mix the questions"
              data-testid="rule-mix"
            />
            <USwitch
              v-model="rules.shuffleOptions"
              label="Mix the options"
            />
          </template>
        </div>
        <template v-if="props.form !== 'game'">
          <UFormField label="When answers show">
            <URadioGroup
              v-model="rules.answers"
              :items="ANSWERS"
              data-testid="rule-answers"
            />
          </UFormField>
          <UFormField
            v-if="written"
            label="Who marks written answers"
          >
            <URadioGroup
              v-model="rules.marking"
              :items="MARKING"
              data-testid="rule-marking"
            />
          </UFormField>
        </template>
      </section>
    </template>
    <template #footer>
      <p
        v-if="gap"
        class="me-auto min-w-0 flex-1 text-sm text-muted"
      >
        {{ gap }}
      </p>
      <UButton
        label="Cancel"
        color="neutral"
        variant="ghost"
        @click="emit('close')"
      />
      <UButton
        :label="x ? 'Save' : 'Add'"
        :loading="busy"
        :disabled="!!gap"
        data-testid="exercise-save"
        @click="done"
      />
    </template>
  </UModal>
</template>
