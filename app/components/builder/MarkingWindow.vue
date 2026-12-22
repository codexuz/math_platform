<script setup lang="ts">
/** One try at an exercise: written answers get a mark and a comment here, the rest is shown as it was marked. */
import type { PublicQuestion } from '#shared/utils/bank'

const props = defineProps<{ id: number }>()
const emit = defineEmits<{ close: [then: 'next' | null] }>()
interface Item { id: number, type: QuestionType, question: PublicQuestion, given: Given | null, answer: string, solution: string, written: boolean, rubric: string | null, marked: boolean, share: number, feedback: string, suggestion: { share: number, feedback: string } | null }
interface Try { id: number, name: string, grade: number | null, at: string, late: boolean, waiting: boolean, feedback: string, percent: number | null, exercise: string, lessonId: number, material: { title: string | null, passage: string | null, audio: string | null, transcript: string | null } | null, questions: Item[] }
const { ok, fail } = useAdminToast()
const { data, error } = useFetch<Try>(`/api/admin/marking/${props.id}`, { lazy: true, server: false, key: `marking-${props.id}` })
const marks = reactive<Record<number, { percent: number | null, feedback: string }>>({})
const feedback = ref('')
watch(data, (d) => {
  if (!d) return
  feedback.value = d.feedback
  for (const q of d.questions.filter(q => q.written)) marks[q.id] = { percent: q.marked ? Math.round(q.share * 100) : null, feedback: q.feedback }
}, { immediate: true })
const accept = (q: Item) => { marks[q.id] = { percent: Math.round(q.suggestion!.share * 100), feedback: q.suggestion!.feedback } }
const QUICK = [0, 25, 50, 75, 100]
const ready = computed(() => Object.values(marks).every(m => m.percent !== null))
const answerText = (q: Item) => (q.given === null ? '' : describeGiven(q.given, q.type, { stem: q.question.stem, options: q.question.options, left: q.question.left, right: q.question.right, items: q.question.items, parts: q.question.parts }, 'en'))
const busy = ref(false)
async function save() {
  busy.value = true
  try {
    await $fetch(`/api/admin/marking/${props.id}`, { method: 'PUT', body: { marks: Object.entries(marks).map(([id, m]) => ({ questionId: Number(id), percent: m.percent, feedback: m.feedback })), feedback: feedback.value } })
    ok('Checked. The learner sees it now')
    clearNuxtData(`marking-${props.id}`)
    emit('close', 'next')
  } catch (e) {
    fail(e)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <USlideover
    :title="data?.name ?? 'Written work'"
    :description="data ? `${data.exercise}, sent ${shortTime(data.at)}${data.late ? ', late' : ''}` : undefined"
    :close="{ onClick: () => emit('close', null) }"
    :ui="{ content: 'sm:max-w-2xl', body: 'space-y-5', footer: 'justify-end' }"
  >
    <template #body>
      <p
        v-if="error"
        class="text-error"
      >
        It could not be loaded. Close this window and open it again.
      </p>
      <USkeleton
        v-else-if="!data"
        class="h-64 rounded-xl"
      />
      <template v-else>
        <details
          v-if="data.material"
          class="rounded-xl border border-default px-4 py-3 text-sm"
        >
          <summary class="cursor-pointer font-medium text-highlighted">
            {{ data.material.title || (data.material.audio ? 'The recording' : 'The text they read') }}
          </summary>
          <audio
            v-if="data.material.audio"
            :src="data.material.audio"
            controls
            preload="none"
            class="mt-3 w-full"
          />
          <MathText
            v-if="data.material.passage ?? data.material.transcript"
            :text="(data.material.passage ?? data.material.transcript)!"
            class="mt-3"
          />
        </details>

        <section
          v-for="(q, i) in data.questions"
          :key="q.id"
          class="space-y-3 rounded-2xl border border-default p-4"
          :data-testid="`mark-${i}`"
        >
          <div class="flex gap-3">
            <span class="shrink-0 text-sm text-muted tabular">{{ i + 1 }}</span>
            <MathText
              :text="q.question.stem.replace(/\{\{\d+\}\}/g, '___')"
              class="min-w-0 flex-1 text-sm font-medium text-highlighted"
            />
            <UBadge
              v-if="!q.written"
              :label="q.share >= 1 ? 'Right' : q.share > 0 ? 'Partly right' : 'Wrong'"
              :color="q.share >= 1 ? 'success' : q.share > 0 ? 'warning' : 'error'"
              variant="subtle"
              class="shrink-0 self-start"
            />
          </div>
          <p
            v-if="q.written"
            class="rounded-xl bg-elevated px-4 py-3 whitespace-pre-wrap text-highlighted"
          >
            {{ q.given || 'No answer' }}
          </p>
          <p
            v-if="q.written && q.rubric"
            class="text-sm text-muted"
          >
            <span class="font-medium text-toned">What to look for:</span> {{ q.rubric }}
          </p>
          <p
            v-if="!q.written"
            class="text-sm text-toned"
          >
            {{ answerText(q) ? 'Answered' : 'No answer' }}<MathText
              v-if="answerText(q)"
              :text="`: ${answerText(q)}`"
              inline
            /><template v-if="q.share < 1">
              . Right: <MathText
                :text="q.answer"
                inline
                class="font-medium text-highlighted"
              />
            </template>
          </p>

          <template v-if="q.written && marks[q.id]">
            <div
              v-if="q.suggestion && !q.marked"
              class="flex flex-wrap items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm"
            >
              <UIcon
                name="i-lucide-sparkles"
                class="size-4.5 shrink-0 text-primary"
              />
              <p class="min-w-48 flex-1 text-toned">
                <span class="font-semibold text-highlighted">AI suggests {{ Math.round(q.suggestion.share * 100) }}%.</span> {{ q.suggestion.feedback }}
              </p>
              <UButton
                label="Use it"
                size="sm"
                color="neutral"
                variant="outline"
                data-testid="accept-suggestion"
                @click="accept(q)"
              />
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <UButton
                v-for="p in QUICK"
                :key="p"
                :label="`${p}%`"
                size="sm"
                color="neutral"
                :variant="marks[q.id]!.percent === p ? 'solid' : 'outline'"
                :aria-pressed="marks[q.id]!.percent === p"
                :data-testid="`mark-${i}-${p}`"
                @click="marks[q.id]!.percent = p"
              />
              <UInputNumber
                v-model="marks[q.id]!.percent"
                :min="0"
                :max="100"
                :step="5"
                size="sm"
                placeholder="%"
                aria-label="Mark in percent"
                class="w-28"
              />
            </div>
            <UTextarea
              v-model="marks[q.id]!.feedback"
              :rows="2"
              autoresize
              :maxlength="2000"
              placeholder="A comment for the learner"
              aria-label="Comment"
              class="w-full"
              :data-testid="`mark-${i}-comment`"
            />
          </template>
        </section>

        <UFormField
          label="About the whole work"
          hint="Optional"
        >
          <UTextarea
            v-model="feedback"
            :rows="2"
            autoresize
            :maxlength="2000"
            class="w-full"
          />
        </UFormField>
      </template>
    </template>
    <template #footer>
      <UButton
        v-if="data"
        :to="`/admin/lessons/${data.lessonId}`"
        label="Open the lesson"
        color="neutral"
        variant="link"
        class="me-auto px-0"
        @click="emit('close', null)"
      />
      <UButton
        label="Save marks"
        :loading="busy"
        :disabled="!data || !ready"
        data-testid="marks-save"
        @click="save"
      />
    </template>
  </USlideover>
</template>
