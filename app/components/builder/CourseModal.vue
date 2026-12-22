<script setup lang="ts">
/** A new course, or the settings of one. Closes with its id, and whether AI should plan it. */
const props = defineProps<{ course?: BuilderCourse, /** It has lessons: the subject stays. */ fixed?: boolean }>()
const emit = defineEmits<{ close: [{ id: number, ai: boolean } | null] }>()
const { fail } = useAdminToast()
const c = props.course
const title = ref(loc3(c?.title))
const description = ref(loc3(c?.description))
const form = reactive({ subject: c?.subject ?? 'maths' as CourseSubject, premium: c?.premium ?? false, exams: [...(c?.exams ?? ['pm', 'ax', 'mu'])] })
const EXAMS = [{ label: 'Presidential schools', value: 'pm' }, { label: 'Al-Khwarizmi', value: 'ax' }, { label: 'Mirzo Ulugbek', value: 'mu' }]
const problem = computed(() => (title.value.uz.trim().length < 2 ? 'name' : form.subject === 'exam' && !form.exams.length ? 'exams' : null))
const busy = ref<'ai' | 'own' | null>(null)
async function save(how: 'ai' | 'own') {
  if (problem.value) return
  busy.value = how
  const text = { title: locOut(title.value), description: locOpt(description.value) }
  try {
    const { id } = c
      ? await $fetch<{ id: number }>(`/api/admin/courses/${c.id}`, { method: 'PUT', body: { ...text, ...form, coverUrl: c.coverUrl, status: c.status, position: c.position } })
      : await $fetch<{ id: number }>('/api/admin/courses', { method: 'POST', body: { title: text.title, subject: form.subject } })
    emit('close', { id, ai: how === 'ai' })
  } catch (e) {
    fail(e)
  } finally {
    busy.value = null
  }
}
</script>

<template>
  <UModal
    :title="course ? 'Edit course' : 'New course'"
    :description="course ? undefined : 'It stays a draft until you publish it.'"
    :close="{ onClick: () => emit('close', null) }"
    :ui="{ footer: 'justify-end flex-wrap' }"
  >
    <template #body>
      <form
        class="space-y-5"
        @submit.prevent="save('own')"
      >
        <BuilderLocField
          v-model="title"
          label="Name"
          required
          autofocus
          placeholder="Ingliz tili"
          :maxlength="120"
          testid="course-title"
        />
        <BuilderLocField
          v-if="course"
          v-model="description"
          label="Description"
          multiline
          :maxlength="500"
        />
        <UFormField
          label="Subject"
          :help="fixed ? 'It decides which exercises lessons can have, so it stays once there are lessons.' : 'It decides which exercises lessons can have.'"
        >
          <USelect
            v-model="form.subject"
            :items="SUBJECT_ITEMS"
            :disabled="fixed"
            class="w-56"
            data-testid="course-subject"
          />
        </UFormField>
        <template v-if="course">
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
        </template>
      </form>
    </template>
    <template #footer>
      <template v-if="course">
        <UButton
          label="Cancel"
          color="neutral"
          variant="ghost"
          @click="emit('close', null)"
        />
        <UButton
          label="Save"
          :loading="!!busy"
          :disabled="!!problem"
          data-testid="course-save"
          @click="save('own')"
        />
      </template>
      <template v-else>
        <UButton
          icon="i-lucide-sparkles"
          label="Plan it with AI"
          color="neutral"
          variant="outline"
          :loading="busy === 'ai'"
          :disabled="!!problem || !!busy"
          data-testid="create-ai"
          @click="save('ai')"
        />
        <UButton
          label="Create"
          :loading="busy === 'own'"
          :disabled="!!problem || !!busy"
          data-testid="create-own"
          @click="save('own')"
        />
      </template>
    </template>
  </UModal>
</template>
