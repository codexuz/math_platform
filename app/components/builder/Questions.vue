<script setup lang="ts">
/** The questions of a lesson or a test: written here in a side panel, or added from the bank. */
const ids = defineModel<number[]>({ required: true })
const props = defineProps<{ title: string, hint: string, questions: Record<number, QuestionBrief> }>()
const emit = defineEmits<{ found: [QuestionBrief[]] }>()
const b = useBuilder()

const open = ref(false)
const question = ref<LoadedQuestion | null>(null)
const topicId = ref<number>()
const loading = ref(false)
async function edit(id: number | null) {
  loading.value = true
  if (id) question.value = await b.act(() => $fetch<LoadedQuestion>(`/api/admin/questions/${id}`)) ?? null
  else {
    question.value = null
    topicId.value ??= (await b.act(() => $fetch<{ id: number }>(`/api/admin/courses/${b.id}/topic`, { method: 'POST' })))?.id
    if (topicId.value) await refreshNuxtData('admin-topics')
  }
  loading.value = false
  open.value = id ? !!question.value : !!topicId.value
}
const form = useTemplateRef('form')
function saved(q: { id: number, status: string, stem: string }) {
  emit('found', [q])
  if (!ids.value.includes(q.id)) ids.value = [...ids.value, q.id]
  open.value = false
}
function deleted() {
  ids.value = ids.value.filter(x => x !== question.value?.id)
  open.value = false
}
const full = computed(() => ids.value.length >= LESSON_PROBLEMS_MAX)
</script>

<template>
  <BuilderPanel
    :title="title"
    :hint="hint"
  >
    <template #actions>
      <UButton
        icon="i-lucide-plus"
        label="New question"
        color="neutral"
        variant="outline"
        :loading="loading"
        :disabled="full"
        data-testid="new-question"
        @click="edit(null)"
      />
    </template>
    <slot />
    <AdminQuestionList
      v-model="ids"
      :questions="props.questions"
      @found="rows => $emit('found', rows)"
      @edit="edit"
    />
    <USlideover
      v-model:open="open"
      :title="question ? 'Edit question' : 'New question'"
      :dismissible="false"
      :ui="{ content: 'max-w-5xl!' }"
    >
      <template #body>
        <AdminQuestionForm
          v-if="open"
          ref="form"
          :question="question"
          :topic-id="topicId"
          in-course
          @saved="saved"
          @deleted="deleted"
        />
      </template>
      <template #footer>
        <UButton
          v-if="question"
          icon="i-lucide-trash-2"
          label="Delete"
          color="error"
          variant="ghost"
          @click="form?.remove()"
        />
        <div class="ms-auto flex gap-2">
          <UButton
            label="Cancel"
            color="neutral"
            variant="ghost"
            @click="open = false"
          />
          <UButton
            label="Save as draft"
            color="neutral"
            variant="outline"
            :disabled="form?.saving"
            data-testid="question-draft"
            @click="form?.save('draft')"
          />
          <UButton
            label="Save question"
            :disabled="!!form?.problem"
            :loading="form?.saving"
            data-testid="question-save"
            @click="form?.save('published')"
          />
        </div>
      </template>
    </USlideover>
  </BuilderPanel>
</template>
