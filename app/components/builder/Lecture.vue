<script setup lang="ts">
/** A lesson's lecture: videos, texts and files in the order learners meet them. */
const blocks = defineModel<BlockItem[]>({ required: true })
const props = defineProps<{ media: Record<number, MediaItem>, questions: Record<number, QuestionBrief> }>()
const emit = defineEmits<{ media: [MediaItem], lookup: [number[]] }>()
const b = useBuilder()

const KINDS = [
  { kind: 'video' as const, label: 'Video', icon: 'i-lucide-video' },
  { kind: 'text' as const, label: 'Text', icon: 'i-lucide-text' },
  { kind: 'file' as const, label: 'File', icon: 'i-lucide-paperclip' }
]
const NAMES: Record<BlockKind, string> = { video: 'Video', text: 'Text', file: 'File' }
const add = (kind: BlockKind) => blocks.value.push({ key: formKey(), data: emptyBlock(kind) })
function move(i: number, d: number) {
  const [x] = blocks.value.splice(i, 1)
  blocks.value.splice(i + d, 0, x!)
}
const WAITING: Record<BlockKind, string> = { video: 'Upload a video or paste its link; until then it is not saved.', text: 'Write something in Uzbek; until then it is not saved.', file: 'Choose a file; until then it is not saved.' }
function gap(x: BlockItem) {
  const out = blockOut(x.data)
  if ('data' in out) return null
  return out.error.startsWith('the marker') ? `Not saved: ${out.error}.` : WAITING[x.data.kind]
}

const picker = ref(false)
let target: FileForm | null = null
function choose(f: FileForm) {
  target = f
  picker.value = true
}
function picked(m: MediaItem) {
  emit('media', m)
  if (target) target.mediaId = m.id
}
// Two clicks delete a block with something in it.
const sure = ref<number | null>(null)
function remove(i: number) {
  const x = blocks.value[i]!
  if ('data' in blockOut(x.data) && sure.value !== x.key) {
    sure.value = x.key
    return
  }
  blocks.value.splice(i, 1)
  sure.value = null
}
</script>

<template>
  <BuilderPanel
    title="Lecture"
    hint="What learners watch or read first."
  >
    <div
      v-for="(x, i) in blocks"
      :key="x.key"
      class="rounded-xl border border-default"
      :data-testid="`block-${i}`"
    >
      <div class="flex items-center gap-1 border-b border-default py-1.5 ps-4 pe-1.5">
        <h3 class="flex-1 text-sm font-semibold text-highlighted">
          {{ NAMES[x.data.kind] }}
        </h3>
        <UButton
          icon="i-lucide-arrow-up"
          color="neutral"
          variant="ghost"
          size="sm"
          aria-label="Move up"
          :disabled="i === 0"
          @click="move(i, -1)"
        />
        <UButton
          icon="i-lucide-arrow-down"
          color="neutral"
          variant="ghost"
          size="sm"
          aria-label="Move down"
          :disabled="i === blocks.length - 1"
          @click="move(i, 1)"
        />
        <UButton
          icon="i-lucide-trash-2"
          :label="sure === x.key ? 'Delete it?' : undefined"
          color="error"
          :variant="sure === x.key ? 'solid' : 'ghost'"
          size="sm"
          aria-label="Delete"
          @click="remove(i)"
          @blur="sure = null"
        />
      </div>
      <div class="space-y-3 p-4">
        <AdminVideoBlock
          v-if="x.data.kind === 'video'"
          v-model="x.data"
          :lang="b.lang.value"
          :media="props.media"
          :questions="props.questions"
          @media="m => $emit('media', m)"
          @lookup="ids => $emit('lookup', ids)"
        />
        <AdminTextField
          v-else-if="x.data.kind === 'text'"
          :key="b.lang.value"
          v-model="x.data.body[b.lang.value]"
          multiline
          :rows="6"
          :placeholder="b.lang.value === 'uz' ? 'Explain it here. Add formulas and pictures with the buttons.' : x.data.body.uz"
          :testid="`text-${i}`"
        />
        <template v-else>
          <div class="flex flex-wrap items-center gap-3">
            <UIcon
              name="i-lucide-file-text"
              class="size-6 text-muted"
            />
            <span class="min-w-0 flex-1 truncate text-sm">{{ (x.data.mediaId && media[x.data.mediaId]?.name) || 'No file yet' }}</span>
            <UButton
              :label="x.data.mediaId ? 'Change file' : 'Choose a file'"
              color="neutral"
              variant="outline"
              @click="choose(x.data)"
            />
          </div>
          <BuilderLocField
            v-model="x.data.title"
            label="Name shown to learners"
            :maxlength="160"
          />
        </template>
        <p
          v-if="gap(x)"
          class="text-sm font-medium text-orange-700 dark:text-orange-300"
        >
          {{ gap(x) }}
        </p>
      </div>
    </div>

    <div class="flex flex-wrap gap-2">
      <UButton
        v-for="k in KINDS"
        :key="k.kind"
        :icon="k.icon"
        :label="`Add ${k.label.toLowerCase()}`"
        color="neutral"
        variant="outline"
        :data-testid="`add-${k.kind}`"
        @click="add(k.kind)"
      />
    </div>
    <AdminMediaPicker
      v-model:open="picker"
      kind="file"
      @pick="picked"
    />
  </BuilderPanel>
</template>
