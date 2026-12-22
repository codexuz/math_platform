<script setup lang="ts">
/** Exercises written by AI from the lesson, a topic or a text: read them, tick the good ones, add those. */
const props = defineProps<{ lessonId: number, subject: CourseSubject, ready: boolean, room: number, add: (list: Activity[]) => Promise<boolean> }>()
const emit = defineEmits<{ close: [added: number] }>()
const attempt = useTry()
const lang = isTaughtLang(props.subject) ? props.subject : undefined
const NAMES: Record<ExerciseKind, string> = { words: 'Word games', sentences: 'Sentences', games: 'Number games', match: 'Match pairs', groups: 'Sort into groups' }
// Number games would not fit most subjects; a teacher can still ask for them in exam courses.
const KINDS = exerciseKinds(props.subject).filter(k => k !== 'games' || props.subject !== 'general')
const kinds = ref<ExerciseKind[]>(KINDS.filter(k => !lang || k === 'words' || k === 'sentences').filter(k => props.subject === 'exam' ? k !== 'games' : true))
const about = ref('')
const busy = ref(false)
interface Draft { on: boolean, activity: Activity, words?: DraftWord[] }
const drafts = ref<Draft[] | null>(null)
const show = ref<Lang3>('uz')
async function write() {
  busy.value = true
  const r = await attempt(() => $fetch<{ words: DraftWord[], activities: Activity[] }>(`/api/admin/lessons/${props.lessonId}/exercises/draft`, { method: 'POST', body: { kinds: kinds.value, about: about.value }, timeout: 300_000 }))
  busy.value = false
  if (!r) return
  const list: Draft[] = r.activities.map(activity => ({ on: true, activity }))
  // The words have no keys yet: they get them when they are added.
  if (r.words.length) list.unshift({ on: true, activity: { type: 'words', words: [], games: [...WORD_GAMES], sortBy: 'category' }, words: r.words })
  drafts.value = list.map((d, i) => ({ ...d, on: i < props.room }))
}
const picked = computed(() => drafts.value?.filter(d => d.on) ?? [])
async function save() {
  busy.value = true
  const list: Activity[] = []
  for (const d of picked.value) {
    if (!d.words || d.activity.type !== 'words') {
      list.push(d.activity)
      continue
    }
    const r = await attempt(() => $fetch<{ keys: string[] }>('/api/admin/words/batch', { method: 'POST', body: { lang, words: d.words!.map(({ key, word }) => ({ key, word })) } }))
    if (!r) {
      busy.value = false
      return
    }
    list.push({ ...d.activity, words: r.keys })
  }
  const done = await props.add(list)
  busy.value = false
  if (done) emit('close', list.length)
}
</script>

<template>
  <UModal
    title="Exercises with AI"
    :description="drafts ? 'Tick the ones to add. You can change them afterwards.' : 'AI drafts exercises for this lesson. You read them before they are added.'"
    :dismissible="false"
    :close="{ onClick: () => emit('close', 0) }"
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
        v-else-if="!drafts"
        class="space-y-5"
      >
        <UFormField label="What to write">
          <BuilderToggles
            v-model="kinds"
            label="Exercises"
            :items="KINDS.map(k => ({ value: k, label: NAMES[k] }))"
          />
        </UFormField>
        <UFormField
          label="Topic or text"
          help="Leave it empty to write about this lesson, or paste a page of the textbook."
        >
          <UTextarea
            v-model="about"
            :rows="5"
            :maxrows="14"
            autoresize
            :maxlength="12000"
            :placeholder="lang ? 'At the doctor: parts of the body, saying what hurts' : 'The parts of a plant and what each one does'"
            class="w-full"
            data-testid="ai-about"
          />
        </UFormField>
      </div>
      <div
        v-else
        class="space-y-3"
      >
        <div class="flex justify-end">
          <BuilderLangs
            v-model="show"
            :items="langChips({ uz: '1', ru: '1', en: '1' })"
            label="Exercises"
          />
        </div>
        <label
          v-for="(d, i) in drafts"
          :key="i"
          class="flex cursor-pointer gap-3 rounded-xl border p-4"
          :class="d.on ? 'border-primary/60' : 'border-default opacity-70'"
          :data-testid="`draft-${i}`"
        >
          <UCheckbox
            v-model="d.on"
            :aria-label="`Add ${activityName(d.activity).toLowerCase()}`"
            :disabled="!d.on && picked.length >= room"
            class="mt-0.5"
          />
          <div class="min-w-0 flex-1 space-y-2">
            <p class="text-sm font-semibold text-highlighted">
              {{ activityName(d.activity) }}
            </p>
            <BuilderActivityView
              :activity="d.activity"
              :words="d.words?.map(w => w.word)"
              :lang="lang"
              :show="show"
            />
          </div>
        </label>
        <p
          v-if="drafts.length > room"
          class="text-sm text-muted"
        >
          A lesson holds {{ ACTIVITIES_MAX }} exercises, so {{ room }} more fit.
        </p>
      </div>
    </template>
    <template #footer>
      <UButton
        v-if="drafts"
        icon="i-lucide-arrow-left"
        label="Write others"
        color="neutral"
        variant="ghost"
        :disabled="busy"
        @click="drafts = null"
      />
      <div class="ms-auto flex gap-2">
        <UButton
          label="Cancel"
          color="neutral"
          variant="ghost"
          :disabled="busy"
          @click="emit('close', 0)"
        />
        <UButton
          v-if="!drafts"
          icon="i-lucide-sparkles"
          :label="busy ? 'Writing…' : 'Write them'"
          :loading="busy"
          :disabled="!ready || !kinds.length"
          data-testid="ai-write"
          @click="write"
        />
        <UButton
          v-else
          :label="`Add ${plural(picked.length, 'exercise')}`"
          :loading="busy"
          :disabled="!picked.length"
          data-testid="ai-add"
          @click="save"
        />
      </div>
    </template>
  </UModal>
</template>
