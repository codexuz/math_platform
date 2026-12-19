<script setup lang="ts">
/**
 * A lesson video: the uploaded file in a <video>, or a YouTube / Vimeo embed. Below it, the
 * teacher's markers ("3-masala · 4:05") as chips that jump to that moment. An uploaded video also
 * remembers where the student stopped (the `progress` event, about every 10 seconds and on pause).
 */
const props = defineProps<{
  video: PlayableVideo
  /** Where to start, in seconds. */
  start?: number
  autoplay?: boolean
}>()
const emit = defineEmits<{ progress: [at: number] }>()
const { t } = useI18n()

const el = ref<HTMLVideoElement | null>(null)
const now = ref(props.start ?? 0)
// For an embed, a jump reloads the frame at the new start.
const embedAt = ref(Math.floor(props.start ?? 0))
const embedPlay = ref(!!props.autoplay)
const embedKey = ref(0)
const src = computed(() => (props.video.source !== 'upload' && props.video.videoId ? embedUrl(props.video.source, props.video.videoId, embedAt.value, embedPlay.value) : null))

let ready = false
function onLoaded() {
  if (!el.value || ready) return
  ready = true
  if (props.start && props.start < (el.value.duration || Infinity) - 3) el.value.currentTime = props.start
  if (props.autoplay) el.value.play().catch(() => {})
}
let lastSent = props.start ?? 0
function onTime() {
  if (!el.value) return
  now.value = el.value.currentTime
  if (Math.abs(now.value - lastSent) >= 10) send()
}
function send() {
  if (!el.value) return
  lastSent = el.value.currentTime
  emit('progress', Math.floor(lastSent))
}

function seek(at: number) {
  if (props.video.source === 'upload') {
    if (!el.value) return
    el.value.currentTime = at
    el.value.play().catch(() => {})
    return
  }
  embedAt.value = Math.floor(at)
  embedPlay.value = true
  embedKey.value++
}
defineExpose({ seek })

/** The marker being watched now (uploads only: an embed does not tell us its time). */
const activeMarker = computed(() => {
  if (props.video.source !== 'upload') return -1
  let at = -1
  props.video.markers.forEach((m, i) => { if (m.at <= now.value + 0.5) at = i })
  return at
})
// The server-rendered <video> can load its metadata before hydration adds the listener.
onMounted(() => { if (el.value && el.value.readyState >= 1) onLoaded() })
onBeforeUnmount(() => { if (el.value && !el.value.paused) send() })
</script>

<template>
  <div class="space-y-3">
    <div class="relative aspect-video overflow-hidden rounded-xl bg-black ring-1 ring-default">
      <video
        v-if="video.source === 'upload' && video.url"
        ref="el"
        :src="video.url"
        :poster="video.posterUrl ?? undefined"
        controls
        playsinline
        preload="metadata"
        controlslist="nodownload"
        class="size-full"
        data-testid="lesson-video"
        @loadedmetadata="onLoaded"
        @timeupdate="onTime"
        @pause="send"
        @ended="send"
      />
      <iframe
        v-else-if="src"
        :key="embedKey"
        :src="src"
        :title="t('les.video')"
        class="size-full"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin"
        data-testid="lesson-embed"
      />
      <div
        v-else
        class="grid size-full place-items-center text-sm text-white/70"
      >
        {{ t('les.noVideo') }}
      </div>
    </div>
    <div
      v-if="video.markers.length"
      class="flex flex-wrap gap-1.5"
      :aria-label="t('les.markers')"
      role="group"
    >
      <button
        v-for="(m, i) in video.markers"
        :key="m.at"
        type="button"
        class="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-sm transition"
        :class="i === activeMarker ? 'border-primary bg-primary/10 text-primary' : 'border-default bg-default text-default hover:border-accented hover:bg-elevated'"
        :data-testid="`marker-${i}`"
        @click="seek(m.at)"
      >
        <span class="font-mono text-xs font-semibold tabular text-muted">{{ clock(m.at) }}</span>
        <span class="font-medium">{{ m.label }}</span>
      </button>
    </div>
  </div>
</template>
