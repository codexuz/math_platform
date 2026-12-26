<script setup lang="ts">
/** The window for writing or changing a question of a lesson or test. A new one can be followed by the next straight away. */
const props = defineProps<{ id?: number, lang?: 'uz' | 'ru' | 'en', /** Where a new question goes, for the title: "of Reading". */ place?: string, /** How many more fit. */ room?: number, /** A question of a mock test. */ mock?: boolean, /** Saves it. */ keep: (q: QuestionInput) => Promise<boolean> }>()
const emit = defineEmits<{ close: [] }>()
const attempt = useTry()
const { ok } = useAdminToast()
const question = ref<LoadedQuestion | null>(null)
const ready = ref(!props.id)
onMounted(async () => {
  if (!props.id) return
  question.value = await attempt(() => $fetch<LoadedQuestion>(`/api/admin/${props.mock ? 'mock-questions' : 'questions'}/${props.id}`)) ?? null
  if (!question.value) return emit('close')
  ready.value = true
})
const form = useTemplateRef('form')
const added = ref(0)
async function save(again = false) {
  if (!(await form.value?.save())) return
  added.value++
  if (!again) return emit('close')
  ok('Added. Write the next one.')
}
</script>

<template>
  <UModal
    :title="id ? 'Edit question' : place ? `New question: ${place}` : 'New question'"
    description="Learners see the solution after they answer."
    :dismissible="false"
    :close="{ onClick: () => emit('close') }"
    :ui="{ content: 'sm:max-w-5xl' }"
  >
    <template #body>
      <div
        v-if="!ready"
        class="grid min-h-72 place-items-center"
      >
        <UIcon
          name="i-lucide-loader-circle"
          class="size-7 animate-spin text-primary"
        />
      </div>
      <AdminQuestionForm
        v-else
        ref="form"
        :key="added"
        :question="question"
        :lang="lang"
        :without="mock ? ['essay'] : undefined"
        :keep="keep"
      />
    </template>
    <template #footer>
      <p class="min-w-0 flex-1 text-sm text-muted">
        {{ form?.problem }}
      </p>
      <UButton
        :label="added ? 'Close' : 'Cancel'"
        color="neutral"
        variant="ghost"
        @click="emit('close')"
      />
      <UButton
        v-if="!id && (room ?? 1) - added > 1"
        label="Add and write another"
        color="neutral"
        variant="outline"
        :disabled="!!form?.problem || !ready || form?.saving"
        data-testid="question-again"
        @click="save(true)"
      />
      <UButton
        :label="id ? 'Save' : 'Add question'"
        :disabled="!!form?.problem || !ready"
        :loading="form?.saving"
        data-testid="question-save"
        @click="save()"
      />
    </template>
  </UModal>
</template>
