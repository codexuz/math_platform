<script setup lang="ts">
/** A real question checked by the server, right on the landing page. */
const { t, locale } = useI18n()
const { data: questions } = await useFetch<PublicQuestion[]>('/api/demo/questions', {
  query: { lang: locale, exam: EXAM_PREP ? 'ms' : 'kids' },
  transform: (qs: unknown) => (qs as (Omit<PublicQuestion, 'id' | 'topicId'> & { id: string, topic: string })[]).map((q, i) => ({ ...q, id: i, topicId: 0, demoId: q.id }) as unknown as PublicQuestion)
})
const index = ref(0)
const given = ref<Given | null>(null)
const result = ref<{ correct: boolean, answer: string, solution: string, key: string | null } | null>(null)
const busy = ref(false)
const q = computed(() => questions.value?.[index.value % (questions.value?.length || 1)])

async function check() {
  if (!q.value || isBlank(given.value)) return
  busy.value = true
  try {
    result.value = await $fetch('/api/demo/check', { method: 'POST', body: { id: (q.value as unknown as { demoId: string }).demoId, given: String(given.value), lang: locale.value } })
  } finally {
    busy.value = false
  }
}
function next() {
  index.value++
  given.value = null
  result.value = null
}
</script>

<template>
  <UCard
    v-if="q"
    class="mx-auto w-full max-w-3xl"
    :ui="{ body: 'p-5 sm:p-8', footer: 'p-4 sm:px-8' }"
    data-testid="try-card"
  >
    <template #header>
      <div class="flex items-center justify-between gap-3">
        <UBadge
          :label="(q as unknown as { topic: string }).topic"
          variant="soft"
          icon="i-lucide-tag"
        />
        <span class="text-sm text-muted tabular">{{ (index % (questions?.length || 1)) + 1 }} / {{ questions?.length }}</span>
      </div>
    </template>

    <QuestionView
      v-model="given"
      :question="q"
      :disabled="!!result"
      :reveal="result ? { key: result.key, correct: result.correct } : null"
    />

    <UAlert
      v-if="result"
      class="mt-6"
      :color="result.correct ? 'success' : 'error'"
      variant="subtle"
      :icon="result.correct ? 'i-lucide-party-popper' : 'i-lucide-lightbulb'"
      :title="result.correct ? t('try.correct') : t('try.wrong')"
      data-testid="result"
    >
      <template #description>
        <p class="mb-1">
          {{ t('try.answer') }}: <MathText
            :text="result.answer"
            inline
          />
        </p>
        <MathText :text="result.solution" />
      </template>
    </UAlert>

    <template #footer>
      <div class="flex justify-end gap-2">
        <UButton
          v-if="!result"
          :label="t('try.check')"
          :disabled="isBlank(given)"
          :loading="busy"
          size="lg"
          data-testid="check"
          @click="check"
        />
        <UButton
          v-else
          :label="t('try.next')"
          trailing-icon="i-lucide-arrow-right"
          size="lg"
          data-testid="next"
          @click="next"
        />
      </div>
    </template>
  </UCard>
</template>
