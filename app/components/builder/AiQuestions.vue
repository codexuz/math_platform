<script setup lang="ts">
/** Questions written by AI from a topic or a text: read them, tick the good ones, add those. */
const props = defineProps<{ /** Where they are written and kept: a lesson's or a mock test's address in the API. */ at: string, /** Said under the topic: what an empty one means. */ help?: string, /** The exercise they go in; without one they start a new one. */ exerciseId?: number, ready: boolean, room: number }>()
const emit = defineEmits<{ close: [added: number] }>()
const attempt = useTry()
interface Draft { type: QuestionType, content: QuestionContent, answer: AnswerKey, difficulty: number }
const about = ref('')
const count = ref(Math.min(5, props.room))
const drafts = ref<Draft[] | null>(null)
const picked = ref<number[]>([])
const dropped = ref(0)
const busy = ref(false)
async function write() {
  busy.value = true
  const r = await attempt(() => $fetch<{ questions: Draft[], dropped: number }>(`${props.at}/questions/draft`, { method: 'POST', body: { about: about.value, count: count.value, exerciseId: props.exerciseId } }))
  busy.value = false
  if (!r) return
  drafts.value = r.questions
  dropped.value = r.dropped
  picked.value = r.questions.map((_, i) => i)
}
async function add() {
  busy.value = true
  const r = await attempt(() => $fetch<{ ids: number[] }>(`${props.at}/questions`, { method: 'POST', body: { exerciseId: props.exerciseId, questions: drafts.value!.filter((_, i) => picked.value.includes(i)) } }))
  busy.value = false
  if (r) emit('close', r.ids.length)
}
const flip = (i: number) => { picked.value = picked.value.includes(i) ? picked.value.filter(x => x !== i) : [...picked.value, i] }
const lang = ref<Lang3>('uz')
const text = (d: Draft) => d.content[lang.value] ?? d.content.uz
</script>

<template>
  <UModal
    title="Questions with AI"
    :description="drafts ? 'Tick the ones to add. You can change them afterwards.' : 'AI writes questions with answers and solutions. A second check drops the ones whose answer it does not confirm.'"
    :dismissible="!busy"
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
        <UFormField
          label="Topic or text"
          :help="help ?? 'Leave it empty to write about this lesson, or paste a text for the questions to be about.'"
        >
          <UTextarea
            v-model="about"
            :rows="5"
            :maxrows="14"
            autoresize
            autofocus
            :maxlength="12000"
            placeholder="Shopping at the bazaar, prices up to 100"
            class="w-full"
            data-testid="ai-about"
          />
        </UFormField>
        <UFormField label="How many">
          <UInputNumber
            v-model="count"
            :min="1"
            :max="Math.min(20, room)"
            class="w-36"
            data-testid="ai-count"
          />
        </UFormField>
      </div>
      <div
        v-else
        class="space-y-3"
      >
        <div class="flex items-center justify-between gap-3">
          <p class="text-sm text-muted">
            {{ dropped ? `${plural(dropped, 'question')} left out: the check gave another answer.` : '' }}
          </p>
          <BuilderLangs
            v-model="lang"
            :items="langChips({ uz: '1', ru: drafts.every(d => d.content.ru) ? '1' : '', en: drafts.every(d => d.content.en) ? '1' : '' })"
            label="Questions"
          />
        </div>
        <label
          v-for="(d, i) in drafts"
          :key="i"
          class="flex cursor-pointer gap-3 rounded-xl border p-4"
          :class="picked.includes(i) ? 'border-primary/60' : 'border-default opacity-70'"
          :data-testid="`draft-${i}`"
        >
          <UCheckbox
            :model-value="picked.includes(i)"
            :aria-label="`Add question ${i + 1}`"
            class="mt-0.5"
            @update:model-value="flip(i)"
          />
          <div class="min-w-0 flex-1 space-y-1.5 text-sm">
            <MathText
              :text="text(d).stem"
              class="font-medium text-highlighted"
            />
            <p
              v-if="text(d).options"
              class="text-muted"
            >
              <template
                v-for="(o, k) in text(d).options"
                :key="k"
              ><MathText
                :text="o"
                inline
              />{{ k < text(d).options!.length - 1 ? ', ' : '' }}</template>
            </p>
            <p class="flex items-start gap-1.5 font-medium text-success">
              <UIcon
                name="i-lucide-check"
                class="mt-0.5 size-4 shrink-0"
              /><MathText
                :text="d.type === 'essay' ? 'Written work, marked afterwards' : describeAnswer(d.answer, d.type, text(d), lang)"
                inline
              />
            </p>
          </div>
        </label>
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
          :disabled="!ready"
          data-testid="ai-write"
          @click="write"
        />
        <UButton
          v-else
          :label="`Add ${plural(picked.length, 'question')}`"
          :loading="busy"
          :disabled="!picked.length"
          data-testid="ai-add"
          @click="add"
        />
      </div>
    </template>
  </UModal>
</template>
