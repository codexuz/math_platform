<script setup lang="ts">
/** A block of the lecture on the lesson page: shown as learners see it, and edited in place. A new one opens for editing. */
const props = defineProps<{ kind: BlockKind, data?: BlockData, shown?: LessonBlockView, first?: boolean, last?: boolean, locked: boolean, subject: CourseSubject, ai: boolean, media: Record<number, MediaItem>, asks: { value: number, label: string }[], save: (d: BlockData) => Promise<boolean> }>()
const emit = defineEmits<{ move: [d: -1 | 1], remove: [], cancel: [], changed: [boolean] }>()
const editing = ref(!props.data)
const root = useTemplateRef<HTMLElement>('root')
onMounted(() => { if (!props.data) root.value?.scrollIntoView({ block: 'center', behavior: 'smooth' }) })
function close() {
  editing.value = false
  emit('changed', false)
  if (!props.data) emit('cancel')
}
const look = computed(() => blockLook(props.kind))
</script>

<template>
  <section
    ref="root"
    class="rounded-2xl border bg-default"
    :class="editing ? 'border-primary' : 'border-default'"
  >
    <header class="flex items-center gap-0.5 border-b border-default py-1.5 ps-4 pe-2">
      <UIcon
        :name="look.icon"
        class="me-2 size-5 shrink-0 text-primary"
      />
      <h3 class="min-w-0 flex-1 truncate text-sm font-semibold text-highlighted">
        {{ data ? look.name : `New ${look.name.toLowerCase()}` }}
      </h3>
      <template v-if="data">
        <UButton
          icon="i-lucide-chevron-up"
          color="neutral"
          variant="ghost"
          size="sm"
          aria-label="Move up"
          :disabled="first || locked"
          @click="emit('move', -1)"
        />
        <UButton
          icon="i-lucide-chevron-down"
          color="neutral"
          variant="ghost"
          size="sm"
          aria-label="Move down"
          :disabled="last || locked"
          @click="emit('move', 1)"
        />
        <UButton
          icon="i-lucide-pencil"
          color="neutral"
          :variant="editing ? 'soft' : 'ghost'"
          size="sm"
          :aria-label="`Edit ${look.name.toLowerCase()}`"
          :disabled="editing || locked"
          data-testid="block-edit"
          @click="editing = true"
        />
        <UButton
          icon="i-lucide-trash-2"
          color="error"
          variant="ghost"
          size="sm"
          :aria-label="`Delete ${look.name.toLowerCase()}`"
          :disabled="locked"
          data-testid="block-delete"
          @click="emit('remove')"
        />
      </template>
    </header>
    <div class="p-4 sm:p-5">
      <BuilderBlockEditor
        v-if="editing"
        :kind="kind"
        :data="data"
        :subject="subject"
        :ai="ai"
        :media="media"
        :asks="asks"
        :save="save"
        @close="close"
        @changed="v => emit('changed', v)"
      />
      <LessonBlock
        v-else-if="shown"
        :block="shown"
      />
    </div>
  </section>
</template>
