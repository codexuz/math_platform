<script setup lang="ts">
/** Says who will see a course and what in it stays hidden, before it is published. */
const props = defineProps<{ courseId: number, title: string, premium: boolean, /** Shown already; hidden but ready; hidden and missing something. */ live: number, ready: number, unready: number }>()
const emit = defineEmits<{ close: [done: boolean] }>()
const { ok, fail } = useAdminToast()
const lessons = ref(props.live === 0)
const busy = ref(false)
async function go() {
  busy.value = true
  try {
    const r = await $fetch<{ shown: number }>(`/api/admin/courses/${props.courseId}/publish`, { method: 'POST', body: { lessons: lessons.value } })
    ok(r.shown ? `The course is published with ${plural(r.shown, 'more lesson')}` : 'The course is published')
    emit('close', true)
  } catch (e) {
    fail(e)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <UModal
    title="Publish the course?"
    :description="premium ? `“${title}” appears for every learner, and those with a subscription can open it.` : `“${title}” appears for every learner on the site and in the app.`"
    :close="{ onClick: () => emit('close', false) }"
    :ui="{ footer: 'justify-end' }"
  >
    <template #body>
      <ul class="space-y-2.5 text-sm">
        <li class="flex items-center gap-2.5">
          <UIcon
            name="i-lucide-circle-play"
            class="size-5 text-success"
          />{{ plural(live + (lessons ? ready : 0), 'lesson') }} learners will see
        </li>
        <li
          v-if="ready && !lessons"
          class="flex items-center gap-2.5"
        >
          <UIcon
            name="i-lucide-eye-off"
            class="size-5 text-muted"
          />{{ plural(ready, 'lesson') }} ready but hidden
        </li>
        <li
          v-if="unready"
          class="flex items-center gap-2.5"
        >
          <UIcon
            name="i-lucide-circle-dashed"
            class="size-5 text-warning"
          />{{ plural(unready, 'lesson') }} with nothing in {{ unready === 1 ? 'it' : 'them' }} yet, so {{ unready === 1 ? 'it stays' : 'they stay' }} hidden
        </li>
      </ul>
      <USwitch
        v-if="ready"
        v-model="lessons"
        class="mt-5"
        :label="ready === 1 ? 'Show the hidden lesson too' : `Show the ${ready} hidden lessons too`"
        description="Read what AI wrote before you show it to children."
        data-testid="publish-lessons"
      />
    </template>
    <template #footer>
      <UButton
        label="Cancel"
        color="neutral"
        variant="ghost"
        @click="emit('close', false)"
      />
      <UButton
        icon="i-lucide-send"
        label="Publish"
        color="success"
        :loading="busy"
        :disabled="!live && !lessons"
        data-testid="publish-go"
        @click="go"
      />
    </template>
  </UModal>
</template>
