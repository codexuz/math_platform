<script setup lang="ts">
/** Asks AI to write into one lesson or test. It adds to what is there, and nothing goes live by itself. */
const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ step: BuilderStep }>()
const b = useBuilder()
const isTest = props.step.kind === 'test'
const isExam = b.data.value.course.subject === 'exam'
const form = reactive({ lecture: !isTest, exercises: !isTest && !isExam, questions: isTest ? 10 : 5, instructions: '' })
const starting = ref(false)
async function start() {
  starting.value = true
  await b.flush()
  const r = await b.act(() => $fetch<{ jobId: number }>(`/api/admin/lessons/${props.step.id}/write`, { method: 'POST', body: form }))
  starting.value = false
  if (!r) return
  open.value = false
  b.watchJob(r.jobId, [props.step.id])
}
</script>

<template>
  <UModal
    v-model:open="open"
    title="Write with AI"
    :description="`For “${b.name(step.title)}”. It is added to what is there, and the ${isTest ? 'test' : 'lesson'} stays a draft until you publish it.`"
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
            label="Exercises"
            :description="b.data.value.course.subject === 'maths' ? 'Number games that fit the lesson' : 'Words with pictures, and sentences to build'"
          />
        </template>
        <UFormField :label="isTest ? 'Questions' : 'Problems'">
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
          @click="open = false"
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
