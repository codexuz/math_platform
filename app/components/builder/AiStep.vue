<script setup lang="ts">
/** Asks AI to write into one lesson or test. It adds to what is there, and nothing goes live by itself. */
const props = defineProps<{ lessonId: number, title: string, kind: StepKind, subject: CourseSubject }>()
const emit = defineEmits<{ close: [jobId: number | null] }>()
const attempt = useTry()
const isTest = props.kind === 'test'
const isExam = props.subject === 'exam'
const form = reactive({ lecture: !isTest, exercises: !isTest && !isExam, questions: isTest ? 10 : 5, instructions: '' })
const starting = ref(false)
async function start() {
  starting.value = true
  const r = await attempt(() => $fetch<{ jobId: number }>(`/api/admin/lessons/${props.lessonId}/write`, { method: 'POST', body: form }))
  starting.value = false
  if (r) emit('close', r.jobId)
}
</script>

<template>
  <UModal
    title="Write with AI"
    :description="`For “${title}”. It is added to what is there already, and stays hidden from learners until you have read it.`"
    :close="{ onClick: () => emit('close', null) }"
  >
    <template #body>
      <div class="space-y-5">
        <template v-if="!isTest">
          <USwitch
            v-model="form.lecture"
            label="Lecture"
            description="A short explanation in Uzbek, Russian and English"
          />
          <USwitch
            v-if="!isExam"
            v-model="form.exercises"
            label="Games"
            :description="subject === 'maths' ? 'Number games that fit the lesson' : 'Words with pictures, and sentences to build'"
          />
        </template>
        <UFormField label="Questions">
          <UInputNumber
            v-model="form.questions"
            :min="0"
            :max="20"
            class="w-36"
          />
        </UFormField>
        <UFormField
          label="Anything to keep in mind"
          hint="Optional"
        >
          <UTextarea
            v-model="form.instructions"
            :rows="3"
            placeholder="Use examples from the bazaar. Only numbers up to 100."
            class="w-full"
            :maxlength="2000"
          />
        </UFormField>
      </div>
    </template>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton
          label="Cancel"
          color="neutral"
          variant="ghost"
          @click="emit('close', null)"
        />
        <UButton
          icon="i-lucide-sparkles"
          label="Write it"
          :loading="starting"
          :disabled="!form.lecture && !form.exercises && !form.questions"
          data-testid="ai-step-start"
          @click="start"
        />
      </div>
    </template>
  </UModal>
</template>
