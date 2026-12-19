<script setup lang="ts">
import { watchDebounced } from '@vueuse/core'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Media · Admin', robots: 'noindex' })
const { ok, fail } = useAdminToast()

const kind = ref<'all' | 'image' | 'audio' | 'video' | 'file'>('all')
const search = ref('')
const page = ref(1)
const { data, refresh, status } = await useFetch<{ items: MediaItem[], total: number, pageSize: number, storage: string }>('/api/admin/media', {
  query: computed(() => ({ kind: kind.value === 'all' ? undefined : kind.value, q: search.value || undefined, page: page.value, pageSize: 24 })),
  watch: false
})
watch([kind, page], () => refresh())
watchDebounced(search, () => { page.value = 1; refresh() }, { debounce: 300 })
const kindTabs = [{ label: 'All', value: 'all' }, { label: 'Pictures', value: 'image' }, { label: 'Recordings', value: 'audio' }, { label: 'Videos', value: 'video' }, { label: 'Files', value: 'file' }]

// Several files at once; each shows its own progress.
const uploads = ref<{ name: string, pct: number, error?: string }[]>([])
const input = ref<HTMLInputElement>()
const dragging = ref(false)
async function uploadAll(files: FileList | File[] | null | undefined) {
  const list = [...(files ?? [])]
  if (!list.length) return
  let done = 0
  await Promise.all(list.map(async (f) => {
    const row = reactive({ name: f.name, pct: 0, error: undefined as string | undefined })
    uploads.value.push(row)
    try {
      await uploadMedia(f, (p) => { row.pct = p })
      done++
      uploads.value = uploads.value.filter(u => u !== row)
    } catch (e) {
      row.error = (e as { data?: { statusMessage?: string } }).data?.statusMessage ?? 'Upload failed'
    }
  }))
  if (input.value) input.value.value = ''
  if (done) ok(`Uploaded ${done} file${done > 1 ? 's' : ''}`)
  page.value = 1
  await refresh()
  if (data.value?.items.some(m => m.status === 'processing')) setTimeout(() => refresh(), 2500)
}

async function copy(m: MediaItem) {
  await navigator.clipboard.writeText(m.url)
  ok('Address copied')
}
const toDelete = ref<MediaItem | null>(null)
async function remove() {
  try {
    await $fetch(`/api/admin/media/${toDelete.value!.id}`, { method: 'DELETE' })
    ok('Deleted')
    await refresh()
  } catch (e) {
    fail(e)
  } finally {
    toDelete.value = null
  }
}
const statusColor = { ready: 'success', processing: 'info', failed: 'error' } as const
</script>

<template>
  <UDashboardPanel id="admin-media">
    <template #header>
      <AdminNavbar title="Media">
        <template #right>
          <UBadge
            v-if="data"
            :label="data.storage === 's3' ? 'S3 storage' : 'Local storage'"
            color="neutral"
            variant="subtle"
          />
          <UButton
            label="Upload"
            icon="i-lucide-upload"
            @click="input?.click()"
          />
        </template>
      </AdminNavbar>
      <UDashboardToolbar>
        <div class="flex w-full flex-wrap items-center gap-3 py-1">
          <UTabs
            v-model="kind"
            :items="kindTabs"
            :content="false"
            size="xs"
            @update:model-value="page = 1"
          />
          <UInput
            v-model="search"
            icon="i-lucide-search"
            size="sm"
            placeholder="Search by file name"
            class="ms-auto w-60"
          />
        </div>
      </UDashboardToolbar>
    </template>

    <template #body>
      <label
        class="flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed p-5 text-center transition"
        :class="dragging ? 'border-primary bg-primary/5' : 'border-default hover:border-primary/60'"
        @dragover.prevent="dragging = true"
        @dragleave="dragging = false"
        @drop.prevent="dragging = false; uploadAll($event.dataTransfer?.files)"
      >
        <UIcon
          name="i-lucide-cloud-upload"
          class="size-7 text-primary"
        />
        <span class="text-sm font-medium text-highlighted">Drop pictures or recordings here, or click to choose</span>
        <span class="text-xs text-muted">Pictures up to 10 MB (turned into WebP in the background) · recordings up to 40 MB</span>
        <input
          ref="input"
          type="file"
          multiple
          class="sr-only"
          :accept="`${MEDIA_ACCEPT.image},${MEDIA_ACCEPT.audio}`"
          data-testid="media-upload"
          @change="uploadAll(($event.target as HTMLInputElement).files)"
        >
      </label>

      <div
        v-if="uploads.length"
        class="space-y-2"
      >
        <div
          v-for="(u, i) in uploads"
          :key="i"
          class="flex items-center gap-3 text-sm"
        >
          <span class="w-48 truncate">{{ u.name }}</span>
          <UProgress
            v-if="!u.error"
            :model-value="u.pct"
            size="sm"
            class="flex-1"
          />
          <span
            v-else
            class="flex-1 text-error"
          >{{ u.error }}</span>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
        <UCard
          v-for="m in data?.items ?? []"
          :key="m.id"
          :ui="{ body: 'p-0 sm:p-0' }"
          :data-testid="`media-${m.id}`"
        >
          <div class="flex aspect-[4/3] items-center justify-center bg-elevated">
            <img
              v-if="m.kind === 'image'"
              :src="m.thumbUrl ?? m.url"
              :alt="m.name"
              loading="lazy"
              class="max-h-full max-w-full object-contain"
            >
            <UIcon
              v-else-if="m.kind === 'video' || m.kind === 'file'"
              :name="m.kind === 'video' ? 'i-lucide-film' : 'i-lucide-file-text'"
              class="size-10 text-primary"
            />
            <div
              v-else
              class="w-full space-y-2 p-3 text-center"
            >
              <UIcon
                name="i-lucide-audio-lines"
                class="size-10 text-primary"
              />
              <audio
                :src="m.url"
                controls
                preload="none"
                class="h-8 w-full"
              />
            </div>
          </div>
          <div class="space-y-1 p-3">
            <p
              class="truncate text-sm font-medium text-highlighted"
              :title="m.name"
            >
              {{ m.name }}
            </p>
            <p class="flex flex-wrap items-center gap-x-2 text-xs text-muted">
              <span>{{ formatBytes(m.size) }}</span>
              <span v-if="m.width">{{ m.width }}×{{ m.height }}</span>
              <span v-if="m.durationSec">{{ formatDuration(m.durationSec) }}</span>
              <UBadge
                v-if="m.status !== 'ready'"
                :label="m.status"
                :color="statusColor[m.status]"
                variant="soft"
                size="sm"
              />
            </p>
            <div class="flex gap-1 pt-1">
              <UButton
                icon="i-lucide-copy"
                size="xs"
                color="neutral"
                variant="ghost"
                aria-label="Copy address"
                @click="copy(m)"
              />
              <UButton
                icon="i-lucide-external-link"
                size="xs"
                color="neutral"
                variant="ghost"
                :to="m.url"
                target="_blank"
                aria-label="Open"
              />
              <UButton
                icon="i-lucide-trash-2"
                size="xs"
                color="error"
                variant="ghost"
                class="ms-auto"
                aria-label="Delete"
                @click="toDelete = m"
              />
            </div>
          </div>
        </UCard>
      </div>
      <UEmpty
        v-if="status === 'success' && !data?.items.length"
        icon="i-lucide-images"
        title="No uploads yet"
        description="Pictures and recordings you upload here can be used in questions."
        variant="naked"
      />
      <div
        v-if="data && data.total > data.pageSize"
        class="flex justify-center"
      >
        <UPagination
          v-model:page="page"
          :total="data.total"
          :items-per-page="data.pageSize"
        />
      </div>

      <UModal
        :open="!!toDelete"
        :title="`Delete ${toDelete?.name}?`"
        description="Files still used by a question cannot be deleted."
        @update:open="v => { if (!v) toDelete = null }"
      >
        <template #footer>
          <div class="flex w-full justify-end gap-2">
            <UButton
              label="Cancel"
              color="neutral"
              variant="ghost"
              @click="toDelete = null"
            />
            <UButton
              label="Delete"
              color="error"
              @click="remove"
            />
          </div>
        </template>
      </UModal>
    </template>
  </UDashboardPanel>
</template>
