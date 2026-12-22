<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const route = useRoute()
const isNew = route.params.id === 'new'
const id = isNew ? null : Number(route.params.id)
useSeoMeta({ title: isNew ? 'New question · Admin' : `Question #${id} · Admin`, robots: 'noindex' })

const question = ref<LoadedQuestion | null>(null)
if (!isNew) {
  const { data, error } = await useFetch<LoadedQuestion>(`/api/admin/questions/${id}`)
  if (error.value || !data.value) throw createError({ statusCode: 404, statusMessage: 'Question not found', fatal: true })
  question.value = data.value
}
const form = useTemplateRef('form')
function saved(q: { id: number }) {
  if (isNew) navigateTo(`/admin/questions/${q.id}`, { replace: true })
}
</script>

<template>
  <UDashboardPanel id="admin-question">
    <template #header>
      <AdminNavbar :title="isNew ? 'New question' : `Question #${id}`">
        <template #right>
          <UButton
            icon="i-lucide-arrow-left"
            label="All questions"
            color="neutral"
            variant="ghost"
            to="/admin/questions"
            class="hidden sm:inline-flex"
          />
          <UButton
            v-if="!isNew"
            icon="i-lucide-trash-2"
            color="error"
            variant="ghost"
            aria-label="Delete"
            @click="form?.remove()"
          />
          <UButton
            label="Save draft"
            color="neutral"
            variant="outline"
            :loading="form?.saving && form.meta.status === 'draft'"
            data-testid="save-draft"
            @click="form?.save('draft')"
          />
          <UButton
            :label="form?.meta.status === 'published' && !isNew ? 'Save' : 'Publish'"
            :loading="form?.saving && form.meta.status === 'published'"
            :disabled="!!form?.problem"
            data-testid="publish"
            @click="form?.save('published')"
          />
        </template>
      </AdminNavbar>
    </template>
    <template #body>
      <AdminQuestionForm
        ref="form"
        :question="question"
        :topic-id="route.query.topic ? Number(route.query.topic) : undefined"
        @saved="saved"
        @deleted="navigateTo('/admin/questions')"
      />
    </template>
  </UDashboardPanel>
</template>
