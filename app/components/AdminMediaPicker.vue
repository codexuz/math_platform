<script setup lang="ts">
import { watchDebounced } from '@vueuse/core'

/** A dialog to upload a picture, recording, lesson video or file, or to pick one already in the library. */
const props = defineProps<{ kind: 'image' | 'audio' | 'video' | 'file' }>()
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ pick: [item: MediaItem] }>()
const { fail } = useAdminToast()

const search = ref('')
const page = ref(1)
const items = ref<MediaItem[]>([])
const total = ref(0)
const loading = ref(false)
async function load(reset = false) {
  if (reset) page.value = 1
  loading.value = true
  try {
    const r = await $fetch<{ items: MediaItem[], total: number }>('/api/admin/media', { query: { kind: props.kind, q: search.value || undefined, page: page.value, pageSize: 24 } })
    items.value = reset ? r.items : [...items.value, ...r.items]
    total.value = r.total
  } catch (e) {
    fail(e)
  } finally {
    loading.value = false
  }
}
watch(open, (v) => { if (v) load(true) })
watchDebounced(search, () => load(true), { debounce: 300 })

const input = ref<HTMLInputElement>()
const progress = ref<number | null>(null)
async function upload(file?: File) {
  if (!file) return
  progress.value = 0
  try {
    const onProgress = (p: number) => { progress.value = p }
    const item = props.kind === 'video' || props.kind === 'file' ? await uploadInParts(file, props.kind, onProgress) : await uploadMedia(file, onProgress)
    if (item.kind !== props.kind) throw { data: { statusMessage: `That is ${WHAT[item.kind]}; this needs ${WHAT[props.kind]}.` } }
    emit('pick', item)
    open.value = false
  } catch (e) {
    fail(e)
  } finally {
    progress.value = null
    if (input.value) input.value.value = ''
  }
}
const WHAT = { image: 'a picture', audio: 'a recording', video: 'a video', file: 'a document' } as const
const TEXT = {
  image: { title: 'Add a picture', description: 'PNG, JPEG, GIF, WebP or SVG, up to 10 MB. Large photos are made smaller automatically.', icon: 'i-lucide-image-up' },
  audio: { title: 'Add a recording', description: 'MP3, M4A, OGG, WAV, WebM or FLAC, up to 40 MB.', icon: 'i-lucide-file-audio' },
  video: { title: 'Add a lesson video', description: 'MP4 (H.264), MOV or WebM, up to 4 GB. Only signed-in students can watch it.', icon: 'i-lucide-file-video' },
  file: { title: 'Add a file', description: 'PDF, DOCX, XLSX or PPTX, up to 100 MB. Only signed-in students can download it.', icon: 'i-lucide-file-up' }
} as const
const dragging = ref(false)
function drop(e: DragEvent) {
  dragging.value = false
  upload(e.dataTransfer?.files?.[0])
}
function pick(item: MediaItem) {
  emit('pick', item)
  open.value = false
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="TEXT[kind].title"
    :description="TEXT[kind].description"
    :ui="{ content: 'sm:max-w-3xl' }"
  >
    <template #body>
      <div class="space-y-4">
        <label
          class="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition"
          :class="dragging ? 'border-primary bg-primary/5' : 'border-default hover:border-primary/60'"
          data-testid="media-drop"
          @dragover.prevent="dragging = true"
          @dragleave="dragging = false"
          @drop.prevent="drop"
        >
          <UIcon
            :name="TEXT[kind].icon"
            class="size-8 text-primary"
          />
          <span class="text-sm font-medium text-highlighted">Drop a file here or click to choose</span>
          <template v-if="progress !== null">
            <UProgress
              :model-value="progress"
              size="sm"
              class="w-48"
            />
            <span class="text-xs text-muted tabular">{{ progress }}%</span>
          </template>
          <input
            ref="input"
            type="file"
            class="sr-only"
            :accept="MEDIA_ACCEPT[kind]"
            data-testid="media-input"
            @change="upload(($event.target as HTMLInputElement).files?.[0])"
          >
        </label>

        <div class="flex items-center gap-3">
          <span class="text-sm font-semibold text-highlighted">Library</span>
          <UInput
            v-model="search"
            icon="i-lucide-search"
            size="sm"
            placeholder="Search by file name"
            class="ms-auto w-56"
          />
        </div>
        <div
          v-if="kind === 'image'"
          class="grid grid-cols-3 gap-3 sm:grid-cols-4"
        >
          <button
            v-for="m in items"
            :key="m.id"
            type="button"
            class="group overflow-hidden rounded-lg border border-default text-start hover:border-primary"
            @click="pick(m)"
          >
            <img
              :src="m.thumbUrl ?? m.url"
              :alt="m.name"
              loading="lazy"
              class="aspect-square w-full bg-elevated object-contain"
            >
            <span class="block truncate px-2 py-1 text-xs text-muted group-hover:text-highlighted">{{ m.name }}</span>
          </button>
        </div>
        <div
          v-else
          class="divide-y divide-default rounded-lg border border-default"
        >
          <div
            v-for="m in items"
            :key="m.id"
            class="flex items-center gap-3 px-3 py-2"
          >
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm text-highlighted">
                {{ m.name }}
              </p>
              <audio
                v-if="kind === 'audio'"
                :src="m.url"
                controls
                preload="none"
                class="mt-1 h-8 w-full"
              />
              <p
                v-else
                class="text-xs text-muted"
              >
                {{ formatBytes(m.size) }}<template v-if="m.durationSec">
                  · {{ formatDuration(m.durationSec) }}
                </template>
              </p>
            </div>
            <UButton
              label="Use"
              size="xs"
              @click="pick(m)"
            />
          </div>
        </div>
        <UEmpty
          v-if="!loading && !items.length"
          icon="i-lucide-folder-open"
          title="Nothing uploaded yet."
          variant="naked"
        />
        <UButton
          v-if="items.length < total"
          label="Load more"
          color="neutral"
          variant="ghost"
          block
          :loading="loading"
          @click="page++; load()"
        />
      </div>
    </template>
  </UModal>
</template>
