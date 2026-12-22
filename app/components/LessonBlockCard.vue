<script setup lang="ts">
/** A block of a lecture in its card: which step it is, what it is, and its content. */
const props = defineProps<{ block: LessonBlockView, step: number, start?: number }>()
const emit = defineEmits<{ progress: [at: number] }>()
const { t } = useI18n()
const ICONS: Record<BlockKind, string> = { video: 'i-lucide-circle-play', text: 'i-lucide-notebook-text', file: 'i-lucide-paperclip', image: 'i-lucide-image', audio: 'i-lucide-headphones', words: 'i-lucide-languages', embed: 'i-lucide-panel-top' }
const kind = computed(() => t(`les.step.${props.block.kind}`))
/** Its own title; a text, a picture and words go by what they are. */
const title = computed(() => ('title' in props.block && props.block.title) || null)
const body = useTemplateRef<{ seek: (at: number) => void }>('body')
defineExpose({ seek: (at: number) => body.value?.seek(at) })
</script>

<template>
  <section
    :id="`block-${block.id}`"
    class="scroll-mt-24 space-y-4 rounded-2xl border border-default bg-default p-4 sm:p-6"
    :data-testid="`block-${block.id}`"
  >
    <div class="flex items-center gap-3">
      <span class="grid size-10 shrink-0 place-items-center rounded-full bg-elevated text-toned">
        <UIcon
          :name="ICONS[block.kind]"
          class="size-5"
        />
      </span>
      <div class="min-w-0 flex-1">
        <p class="text-xs font-semibold text-muted">
          {{ [t('player.stepN', { n: step }), ...(title ? [kind] : [])].join(', ') }}
        </p>
        <h3 class="truncate text-lg font-semibold text-highlighted">
          {{ title ?? kind }}
        </h3>
      </div>
    </div>
    <LessonBlock
      ref="body"
      :block="block"
      :start="start"
      @progress="at => emit('progress', at)"
    />
  </section>
</template>
