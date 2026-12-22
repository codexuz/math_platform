<script setup lang="ts">
/** A copy of a course under a new name: a draft of its own, to change freely. */
const props = defineProps<{ courseId: number, title: Localized }>()
const emit = defineEmits<{ close: [id: number | null] }>()
const { ok } = useAdminToast()
const attempt = useTry()
const title = ref(loc3({ uz: `${props.title.uz} (nusxa)`, ...(props.title.ru ? { ru: `${props.title.ru} (копия)` } : {}), ...(props.title.en ? { en: `${props.title.en} (copy)` } : {}) }))
const busy = ref(false)
async function copy() {
  if (!title.value.uz.trim()) return
  busy.value = true
  const r = await attempt(() => $fetch<{ id: number }>(`/api/admin/courses/${props.courseId}/copy`, { method: 'POST', body: { title: locOut(title.value) } }))
  busy.value = false
  if (!r) return
  ok('Copied as a draft')
  emit('close', r.id)
}
</script>

<template>
  <UModal
    title="Copy the course"
    description="Its units, lessons, exercises and questions are copied into a new draft. Learners’ results stay with this one."
    :close="{ onClick: () => emit('close', null) }"
    :ui="{ footer: 'justify-end' }"
  >
    <template #body>
      <form
        id="copy-course"
        @submit.prevent="copy"
      >
        <BuilderLocField
          v-model="title"
          label="Name of the copy"
          required
          autofocus
          :maxlength="120"
          testid="copy-title"
        />
      </form>
    </template>
    <template #footer>
      <UButton
        label="Cancel"
        color="neutral"
        variant="ghost"
        @click="emit('close', null)"
      />
      <UButton
        type="submit"
        form="copy-course"
        label="Copy"
        :loading="busy"
        :disabled="!title.uz.trim()"
        data-testid="copy-course"
      />
    </template>
  </UModal>
</template>
