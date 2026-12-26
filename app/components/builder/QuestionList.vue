<script setup lang="ts">
/** The questions of an exercise or a test, in order, and the ways to add more. */
const props = defineProps<{ ids: number[], questions: Record<number, BuilderQuestion>, reports: Record<number, number>, locked: boolean, /** How many fit. */ max?: number }>()
const emit = defineEmits<{ open: [id?: number], order: [ids: number[]], drop: [id: number], ai: [] }>()
const confirm = useConfirm()
const full = computed(() => props.ids.length >= (props.max ?? LESSON_PROBLEMS_MAX))
function move(i: number, d: -1 | 1) {
  const list = [...props.ids]
  ;[list[i], list[i + d]] = [list[i + d]!, list[i]!]
  emit('order', list)
}
const drop = (i: number) => confirm({ title: `Delete question ${i + 1}?`, text: 'It is deleted for good, with learners’ answers to it. Marks they already have stay.', action: 'Delete', run: async () => emit('drop', props.ids[i]!) })
const keyOf = (q: BuilderQuestion) => (q.type === 'essay' ? 'Marked by a person or AI' : describeAnswer(q.answer, q.type, q.content.uz, 'en'))
</script>

<template>
  <div data-testid="questions">
    <ol
      v-if="ids.length"
      class="divide-y divide-default"
    >
      <li
        v-for="(q, i) in ids"
        :key="q"
        class="flex items-center gap-1 py-2 ps-4 pe-2"
        :data-testid="`question-${i}`"
      >
        <span class="w-5 shrink-0 text-sm text-muted tabular">{{ i + 1 }}</span>
        <template v-if="questions[q]">
          <UIcon
            :name="TYPE_ICONS[questions[q]!.type]"
            :title="TYPE_LABELS[questions[q]!.type]"
            class="me-2 size-4.5 shrink-0 text-muted max-sm:hidden"
          />
          <button
            type="button"
            class="min-w-0 flex-1 rounded-md text-start focus-visible:outline-2 focus-visible:outline-primary"
            :aria-label="`Edit question ${i + 1}`"
            :disabled="locked"
            @click="emit('open', q)"
          >
            <MathText
              :text="oneLine(questions[q]!.stem)"
              inline
              class="block truncate text-sm font-medium text-highlighted"
            />
            <span class="flex items-center gap-1 text-xs text-success">
              <UIcon
                :name="questions[q]!.type === 'essay' ? 'i-lucide-pen-line' : 'i-lucide-check'"
                class="size-3.5 shrink-0"
              /><MathText
                :text="keyOf(questions[q]!)"
                inline
                class="truncate"
              />
            </span>
          </button>
          <span
            v-if="questions[q]!.points !== 1"
            class="me-1 shrink-0 text-xs text-muted tabular"
          >{{ plural(questions[q]!.points, 'point') }}</span>
          <UBadge
            v-if="reports[q]"
            :label="plural(reports[q]!, 'report')"
            icon="i-lucide-flag"
            color="error"
            variant="subtle"
            class="me-1 shrink-0"
          />
        </template>
        <UButton
          icon="i-lucide-chevron-up"
          color="neutral"
          variant="ghost"
          size="sm"
          :disabled="i === 0 || locked"
          :aria-label="`Move question ${i + 1} up`"
          @click="move(i, -1)"
        />
        <UButton
          icon="i-lucide-chevron-down"
          color="neutral"
          variant="ghost"
          size="sm"
          :disabled="i === ids.length - 1 || locked"
          :aria-label="`Move question ${i + 1} down`"
          data-testid="question-down"
          @click="move(i, 1)"
        />
        <UButton
          icon="i-lucide-trash-2"
          color="neutral"
          variant="ghost"
          size="sm"
          :disabled="locked"
          :aria-label="`Delete question ${i + 1}`"
          data-testid="question-drop"
          @click="drop(i)"
        />
      </li>
    </ol>
    <footer
      class="flex flex-wrap gap-1 p-1.5"
      :class="ids.length ? 'border-t border-default' : ''"
    >
      <UButton
        icon="i-lucide-plus"
        label="Add question"
        color="neutral"
        variant="ghost"
        size="sm"
        :disabled="full || locked"
        data-testid="add-question"
        @click="emit('open')"
      />
      <UButton
        icon="i-lucide-sparkles"
        label="Questions with AI"
        color="neutral"
        variant="ghost"
        size="sm"
        :disabled="full || locked"
        data-testid="ai-questions"
        @click="emit('ai')"
      />
    </footer>
  </div>
</template>
