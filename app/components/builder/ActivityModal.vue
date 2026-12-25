<script setup lang="ts">
/** The window for one practice exercise: what it practises, and which kinds of rounds. */
const props = defineProps<{ activity?: Activity, type: Activity['type'], subject: CourseSubject, ai: boolean, /** Saves it; the window stays open when that fails. */ save: (a: Activity) => Promise<boolean> }>()
const emit = defineEmits<{ close: [] }>()
const form = ref<ActivityForm>((props.activity ? activityItem(props.activity) : emptyActivity(props.type)).data)
const gap = computed(() => activityGap(form.value))
const busy = ref(false)
async function done() {
  busy.value = true
  const kept = await props.save(activityOut(form.value))
  busy.value = false
  if (kept) emit('close')
}
const NAMES: Record<Activity['type'], string> = { maths: 'number practice', words: 'word practice', sentences: 'sentences', match: 'pairs to match', groups: 'groups to tell apart' }
const ABOUT: Record<Activity['type'], string> = { maths: 'New numbers are made every time.', words: 'The same words come back in several ways: their meaning, their sound, in a sentence, and written from memory.', sentences: 'Learners put the words of each sentence in order, fill a gap in it, and write it down from hearing where it has a recording.', match: 'Learners find what belongs together: a term and its meaning, a country and its capital.', groups: 'Learners put each card in its group, or mark the ones that belong to it.' }
</script>

<template>
  <UModal
    :title="`${activity ? 'Edit' : 'New'} ${NAMES[type]}`"
    :description="ABOUT[type]"
    :dismissible="false"
    :close="{ onClick: () => emit('close') }"
    :ui="{ content: 'sm:max-w-2xl', footer: 'justify-end' }"
  >
    <template #body>
      <BuilderActivityFields
        v-model="form"
        :subject="subject"
        :ai="ai"
      />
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
        :label="activity ? 'Save' : 'Add'"
        :loading="busy"
        :disabled="!!gap"
        data-testid="activity-save"
        @click="done"
      />
    </template>
  </UModal>
</template>
