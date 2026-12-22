<script setup lang="ts">
/** The window for writing or changing a question of a lesson or test. */
const props = defineProps<{ courseId: number, id?: number, /** Learners see the lesson, so the question goes live with it. */ live: boolean, /** Puts a new question in the lesson. */ add: (id: number) => Promise<boolean> }>()
const emit = defineEmits<{ close: [changed: boolean] }>()
const attempt = useTry()
const question = ref<LoadedQuestion | null>(null)
const topicId = ref<number>()
const ready = ref(false)
onMounted(async () => {
  if (props.id) question.value = await attempt(() => $fetch<LoadedQuestion>(`/api/admin/questions/${props.id}`)) ?? null
  else topicId.value = (await attempt(() => $fetch<{ id: number }>(`/api/admin/courses/${props.courseId}/topic`, { method: 'POST' })))?.id
  if (!question.value && !topicId.value) return emit('close', false)
  await refreshNuxtData('admin-topics')
  ready.value = true
})
const form = useTemplateRef('form')
async function saved(q: { id: number }) {
  if (props.id || await props.add(q.id)) emit('close', true)
}
const others = computed(() => (question.value?.usedIn.length ?? 1) - 1)
</script>

<template>
  <UModal
    :title="id ? 'Edit question' : 'New question'"
    :description="others > 0 ? `It is also in ${plural(others, 'other lesson')}, and changes there too.` : 'Learners see the solution after they answer.'"
    :dismissible="false"
    :close="{ onClick: () => emit('close', false) }"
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
        :question="question"
        :topic-id="topicId"
        in-course
        @saved="saved"
        @deleted="emit('close', true)"
      />
    </template>
    <template #footer>
      <p class="min-w-0 flex-1 text-sm text-muted">
        {{ form?.problem }}
      </p>
      <UButton
        label="Cancel"
        color="neutral"
        variant="ghost"
        @click="emit('close', false)"
      />
      <UButton
        :label="id ? 'Save' : 'Add question'"
        :disabled="!!form?.problem || !ready"
        :loading="form?.saving"
        data-testid="question-save"
        @click="form?.save(live ? 'published' : question?.status ?? 'draft')"
      />
    </template>
  </UModal>
</template>
