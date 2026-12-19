<script setup lang="ts">
/**
 * A lesson video in the editor: an upload (to our storage) or a YouTube / Vimeo link, its title,
 * and its markers: the moments the teacher starts each problem. A marker can name a bank question;
 * a student who answers that question in practice then gets "Video yechim" starting at the marker.
 */
const block = defineModel<VideoForm>({ required: true })
const props = defineProps<{ lang: Lang3, media: Record<number, MediaItem>, questions: Record<number, QuestionBrief> }>()
const emit = defineEmits<{ media: [item: MediaItem], lookup: [ids: number[]] }>()

const pickerOpen = ref(false)
const upload = computed(() => (block.value.mediaId ? props.media[block.value.mediaId] : undefined))
function picked(m: MediaItem) {
  emit('media', m)
  block.value.mediaId = m.id
  block.value.durationSec = m.durationSec
}

const linkError = ref('')
function setLink(v: string) {
  block.value.link = v
  const p = parseVideoUrl(v)
  linkError.value = v.trim() && !p ? 'Paste a YouTube or Vimeo address.' : ''
  block.value.videoId = p?.videoId ?? null
  if (p) block.value.source = p.source
}
const isLink = computed(() => block.value.source !== 'upload')
function setMode(mode: 'upload' | 'link') {
  if (mode === 'upload') block.value.source = 'upload'
  else block.value.source = parseVideoUrl(block.value.link)?.source ?? 'youtube'
}
const embed = computed(() => (isLink.value && block.value.videoId ? embedUrl(block.value.source as 'youtube' | 'vimeo', block.value.videoId, 0) : null))
const lengthText = ref(block.value.durationSec ? clock(block.value.durationSec) : '')
watch(lengthText, (v) => { block.value.durationSec = parseClock(v) })

// Markers.
const preview = ref<HTMLVideoElement | null>(null)
function addMarker(at?: number) {
  const n = block.value.markers.length + 1
  const sec = at ?? (preview.value ? Math.floor(preview.value.currentTime) : (Math.max(0, ...block.value.markers.map(m => parseClock(m.at) ?? 0)) + 60))
  block.value.markers.push({ key: formKey(), at: clock(sec), label: `${n}-masala`, questionId: null })
}
function sortMarkers() {
  block.value.markers.sort((a, b) => (parseClock(a.at) ?? 0) - (parseClock(b.at) ?? 0))
}
function jump(m: MarkerForm) {
  const at = parseClock(m.at)
  if (preview.value && at !== null) {
    preview.value.currentTime = at
    preview.value.play().catch(() => {})
  }
}
function setQuestion(m: MarkerForm, v: string | number) {
  const n = Number(v)
  m.questionId = Number.isInteger(n) && n > 0 ? n : null
  if (m.questionId && !props.questions[m.questionId]) emit('lookup', [m.questionId])
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-3">
      <UTabs
        :model-value="isLink ? 'link' : 'upload'"
        :items="[{ label: 'Upload', value: 'upload', icon: 'i-lucide-upload' }, { label: 'YouTube / Vimeo', value: 'link', icon: 'i-lucide-link' }]"
        size="xs"
        :content="false"
        @update:model-value="v => setMode(v as 'upload' | 'link')"
      />
      <UInput
        v-model="block.title[lang]"
        :placeholder="lang === 'uz' ? 'Title (optional), e.g. 1–5-masalalar' : block.title.uz || 'Title (optional)'"
        size="sm"
        class="min-w-48 flex-1"
      />
    </div>

    <div class="grid gap-4 lg:grid-cols-[minmax(0,22rem)_1fr]">
      <!-- The video -->
      <div class="space-y-2">
        <template v-if="!isLink">
          <video
            v-if="upload"
            ref="preview"
            :src="upload.url"
            controls
            preload="metadata"
            class="aspect-video w-full rounded-lg bg-black"
            data-testid="admin-video-preview"
          />
          <button
            v-else
            type="button"
            class="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-default text-sm text-muted transition hover:border-primary/60 hover:text-highlighted"
            data-testid="video-pick"
            @click="pickerOpen = true"
          >
            <UIcon
              name="i-lucide-file-video"
              class="size-8 text-primary"
            />
            Upload or choose a video
          </button>
          <div
            v-if="upload"
            class="flex items-center gap-2 text-xs text-muted"
          >
            <span class="min-w-0 flex-1 truncate">{{ upload.name }} · {{ formatBytes(upload.size) }}<template v-if="upload.durationSec"> · {{ formatDuration(upload.durationSec) }}</template></span>
            <UButton
              label="Replace"
              size="xs"
              color="neutral"
              variant="ghost"
              @click="pickerOpen = true"
            />
          </div>
        </template>
        <template v-else>
          <UInput
            :model-value="block.link"
            placeholder="https://youtu.be/… or https://vimeo.com/…"
            icon="i-lucide-link"
            class="w-full"
            :color="linkError ? 'error' : undefined"
            data-testid="video-link"
            @update:model-value="v => setLink(String(v))"
          />
          <p
            v-if="linkError"
            class="text-xs text-error"
          >
            {{ linkError }}
          </p>
          <iframe
            v-if="embed"
            :src="embed"
            title="Preview"
            class="aspect-video w-full rounded-lg bg-black"
            allow="encrypted-media; picture-in-picture; fullscreen"
            allowfullscreen
          />
          <UFormField
            label="Length"
            hint="mm:ss, shown to students"
            size="sm"
          >
            <UInput
              v-model="lengthText"
              placeholder="12:30"
              size="sm"
              class="w-28"
            />
          </UFormField>
        </template>
      </div>

      <!-- Markers -->
      <div class="space-y-2">
        <div class="flex items-center gap-2">
          <span class="text-sm font-semibold text-highlighted">Problem markers</span>
          <span class="text-xs text-muted">{{ block.markers.length }}</span>
          <UButton
            :label="!isLink && upload ? 'Add at current time' : 'Add marker'"
            icon="i-lucide-map-pin-plus"
            size="xs"
            color="neutral"
            variant="outline"
            class="ms-auto"
            data-testid="marker-add"
            @click="addMarker()"
          />
        </div>
        <p
          v-if="!block.markers.length"
          class="text-xs text-muted"
        >
          Mark where each problem starts so students can jump to it. {{ !isLink ? 'Play the video, pause at a problem and press “Add at current time”.' : '' }} Give the marker a question number to show this moment as the video solution of that question.
        </p>
        <div
          v-for="(m, i) in block.markers"
          :key="m.key"
          class="grid grid-cols-[4.5rem_1fr_6rem_auto] items-start gap-2"
          :data-testid="`admin-marker-${i}`"
        >
          <UInput
            v-model="m.at"
            size="sm"
            placeholder="0:00"
            :color="parseClock(m.at) === null ? 'error' : undefined"
            class="font-mono"
            aria-label="Time"
            @blur="sortMarkers"
          >
            <template
              v-if="!isLink && upload"
              #trailing
            >
              <UButton
                icon="i-lucide-play"
                size="xs"
                color="neutral"
                variant="link"
                class="-me-1.5 p-0.5"
                aria-label="Play from here"
                @click="jump(m)"
              />
            </template>
          </UInput>
          <UInput
            v-model="m.label"
            size="sm"
            placeholder="3-masala"
            aria-label="Label"
          />
          <div class="space-y-0.5">
            <UInput
              :model-value="m.questionId ? String(m.questionId) : ''"
              size="sm"
              placeholder="Q #"
              inputmode="numeric"
              aria-label="Question number"
              @update:model-value="v => setQuestion(m, v)"
            />
          </div>
          <UButton
            icon="i-lucide-x"
            size="sm"
            color="neutral"
            variant="ghost"
            aria-label="Remove marker"
            @click="block.markers.splice(i, 1)"
          />
          <p
            v-if="m.questionId"
            class="col-span-3 col-start-2 -mt-1 truncate text-xs"
            :class="questions[m.questionId] ? 'text-muted' : 'text-warning'"
          >
            <template v-if="questions[m.questionId]">
              #{{ m.questionId }} <MathText
                :text="questions[m.questionId]?.stem ?? ''"
                inline
              /><template v-if="questions[m.questionId]?.status !== 'published'">
                · {{ questions[m.questionId]?.status }}
              </template>
            </template>
            <template v-else>
              No question #{{ m.questionId }}
            </template>
          </p>
        </div>
      </div>
    </div>

    <AdminMediaPicker
      v-model:open="pickerOpen"
      kind="video"
      @pick="picked"
    />
  </div>
</template>
