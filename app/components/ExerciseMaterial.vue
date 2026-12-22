<script setup lang="ts">
/**
 * What an exercise's questions are about: a text to read, or a recording. A recording that may be
 * heard only a few times has a player of its own, which counts; the count is kept in the browser
 * for the try it belongs to.
 */
const props = defineProps<{ material: MaterialView, /** The try, to count plays for; none while looking back. */ attempt?: number }>()
const { t } = useI18n()
const player = useTemplateRef<HTMLAudioElement>('player')
const limit = computed(() => (props.attempt === undefined ? 0 : props.material.plays))
const used = ref(0)
const playing = ref(false)
const begun = ref(false)
const share = ref(0)
const key = computed(() => `plays-${props.attempt}`)
onMounted(() => { used.value = Number(sessionStorage.getItem(key.value) ?? localStorage.getItem(key.value) ?? 0) })
const left = computed(() => Math.max(0, limit.value - used.value))
const spent = computed(() => limit.value > 0 && !left.value && !begun.value)
async function toggle() {
  const a = player.value
  if (!a) return
  if (playing.value) return a.pause()
  if (!begun.value) {
    if (!left.value) return
    used.value++
    begun.value = true
    try { localStorage.setItem(key.value, String(used.value)) } catch { /* counted on this page only */ }
  }
  await a.play().catch(() => {})
}
function ended() {
  playing.value = false
  begun.value = false
  share.value = 0
}
</script>

<template>
  <section
    class="space-y-3"
    data-testid="material"
  >
    <h2
      v-if="material.title"
      class="text-xl font-extrabold text-highlighted"
    >
      {{ material.title }}
    </h2>
    <template v-if="material.audio">
      <audio
        v-if="!limit"
        :src="material.audio"
        controls
        preload="metadata"
        class="w-full"
        :aria-label="material.title ?? t('task.listen')"
      />
      <div
        v-else
        class="flex items-center gap-4 rounded-2xl bg-primary/8 p-3 pe-5"
      >
        <audio
          ref="player"
          :src="material.audio"
          preload="auto"
          @play="playing = true"
          @pause="playing = false"
          @ended="ended"
          @timeupdate="share = player?.duration ? player.currentTime / player.duration : 0"
        />
        <button
          type="button"
          class="grid size-13 shrink-0 place-items-center rounded-full bg-primary text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-95 disabled:bg-accented disabled:text-muted"
          :disabled="spent"
          :aria-label="t(playing ? 'task.pause' : 'task.play')"
          data-testid="material-play"
          @click="toggle"
        >
          <UIcon
            :name="playing ? 'i-lucide-pause' : 'i-lucide-play'"
            class="size-6"
          />
        </button>
        <div class="min-w-0 flex-1 space-y-2">
          <div class="h-2 overflow-hidden rounded-full bg-accented">
            <div
              class="h-full rounded-full bg-primary"
              :style="{ width: `${share * 100}%` }"
            />
          </div>
          <p
            class="text-sm font-semibold text-toned"
            data-testid="plays-left"
          >
            {{ spent ? t('task.playsNone') : t('task.playsLeft', { n: left }) }}
          </p>
        </div>
      </div>
      <details
        v-if="material.transcript"
        class="rounded-xl bg-elevated/60 px-4 py-3"
      >
        <summary class="cursor-pointer text-sm font-semibold text-highlighted">
          {{ t('les.transcript') }}
        </summary>
        <p class="mt-3 whitespace-pre-line text-toned">
          {{ material.transcript }}
        </p>
      </details>
    </template>
    <MathText
      v-if="material.passage"
      :text="material.passage"
      class="text-[1.05rem] leading-7"
    />
  </section>
</template>
