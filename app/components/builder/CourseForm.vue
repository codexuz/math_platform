<script setup lang="ts">
const b = useBuilder()
const c = b.data.value.course
const title = ref(loc3(c.title))
const description = ref(loc3(c.description))
const form = reactive({ subject: c.subject, premium: c.premium, exams: [...c.exams], coverUrl: c.coverUrl })
const hasSteps = computed(() => b.data.value.steps.length > 0)
const EXAMS = [{ label: 'Presidential schools', value: 'pm' }, { label: 'Al-Khwarizmi', value: 'ax' }, { label: 'Mirzo Ulugbek', value: 'mu' }]
useAutosave(() => (title.value.uz.trim() && form.exams.length ? { title: locOut(title.value), description: locOpt(description.value), ...form, status: b.data.value.course.status } : null), async (body) => {
  await $fetch(`/api/admin/courses/${b.id}`, { method: 'PUT', body })
})
watch([title, description, form], () => {
  Object.assign(b.data.value.course, { title: { ...title.value }, description: { ...description.value }, ...form })
}, { deep: true })
</script>

<template>
  <BuilderPanel title="Course">
    <BuilderLocField
      v-model="title"
      label="Name"
      required
      :maxlength="120"
      testid="course-title"
    />
    <BuilderLocField
      v-model="description"
      label="Description"
      multiline
      :maxlength="500"
    />
    <UFormField
      label="Subject"
      :help="hasSteps ? 'It decides which exercises lessons can have, so it stays once there are lessons.' : 'It decides which exercises lessons can have.'"
    >
      <USelect
        v-model="form.subject"
        :items="SUBJECT_ITEMS"
        :disabled="hasSteps"
        class="w-56"
      />
    </UFormField>
    <UFormField
      v-if="form.subject === 'exam'"
      label="For learners preparing for"
      :error="form.exams.length ? undefined : 'Choose at least one.'"
    >
      <UCheckboxGroup
        v-model="form.exams"
        :items="EXAMS"
      />
    </UFormField>
    <USwitch
      v-model="form.premium"
      label="Premium course"
      description="Only learners with a subscription can open it."
    />
    <template #footer>
      <UButton
        icon="i-lucide-trash-2"
        label="Delete course"
        color="error"
        variant="ghost"
        data-testid="delete-course"
        @click="b.deleting.value = { type: 'course', id: b.id }"
      />
    </template>
  </BuilderPanel>
</template>
