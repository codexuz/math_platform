<script setup lang="ts">
/** The window for one exercise with games: what it practises, and which games. */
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
const NAMES: Record<Activity['type'], string> = { maths: 'number games', words: 'word games', sentences: 'sentences', match: 'pairs to match', groups: 'groups to sort' }
const ABOUT: Record<Activity['type'], string> = { maths: 'New numbers are made every time a learner plays.', words: 'The same words come back in several games, with their pictures and sound.', sentences: 'Learners put the words of each sentence in order.', match: 'Learners find what belongs together: a term and its meaning, a country and its capital.', groups: 'Learners sort cards into baskets, or catch the ones of a group.' }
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
