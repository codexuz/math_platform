<script setup lang="ts">
/**
 * A lesson's lecture in the focused player: the teacher's videos (with markers), notes, pictures,
 * recordings and files, each in its own card, then a button to the lesson's words or exercises.
 * Where each video stopped is remembered; coming to the end marks the lecture gone through.
 */
definePageMeta({ layout: false, middleware: 'auth' })
const { t, locale } = useI18n()
const route = useRoute()
useHead({ bodyAttrs: { class: 'game' } })
const id = computed(() => Number(route.params.id))
const { data, error } = await useFetch<LessonView>(() => `/api/lessons/${id.value}`, { query: { lang: locale } })
if (error.value) throw createError({ statusCode: error.value.statusCode ?? 404, statusMessage: 'Not found', fatal: true })
useSeoMeta({ title: () => data.value?.title ?? t('app.lessons'), robots: 'noindex' })

function saveProgress(blockId: number, at: number) {
  if (data.value) data.value.positions[blockId] = at
  $fetch(`/api/lessons/${id.value}/progress`, { method: 'POST', body: { blockId, at } }).catch(() => {})
}

// A step on the course page links to its block (#block-12).
onMounted(() => {
  if (route.hash.startsWith('#block-')) nextTick(() => document.getElementById(route.hash.slice(1))?.scrollIntoView({ block: 'start', behavior: 'smooth' }))
})
const blocks = computed(() => data.value?.blocks ?? [])
const videoCount = computed(() => blocks.value.filter(b => b.kind === 'video').length)
const hasVideo = computed(() => videoCount.value > 0)

const hub = computed(() => `/app/lesson/${id.value}`)
const crumbs = computed(() => data.value ? [{ label: data.value.course.title, to: '/app' }, { label: data.value.title, to: hub.value }, { label: t('hub.theory') }] : [])
const back = () => navigateTo(hub.value)

// What follows the lecture: the lesson's words, else its exercises, else back to its page.
const showError = useApiError()
const { note } = useSettled()
const next = computed(() => data.value?.words ? 'words' : data.value?.exercises ? 'exercises' : 'done')
/** Marks the lecture gone through, once. */
let seen: Promise<unknown> | null = null
const markSeen = () => (seen ??= $fetch<Settled>(`/api/lessons/${id.value}/progress`, { method: 'POST', body: { done: true } }).then(note))
const busy = ref(false)
async function go() {
  busy.value = true
  try {
    await markSeen()
    await navigateTo(next.value === 'words' ? `${hub.value}/vocabulary` : next.value === 'exercises' ? `${hub.value}/exercises` : hub.value)
  } catch (e) {
    seen = null
    showError(e)
  } finally {
    busy.value = false
  }
}
const end = useTemplateRef<HTMLElement>('end')
let watcher: IntersectionObserver | null = null
onMounted(() => {
  if (!end.value) return
  watcher = new IntersectionObserver((e) => { if (e.some(x => x.isIntersecting)) markSeen().catch(() => { seen = null }) }, { threshold: 0.6 })
  watcher.observe(end.value)
})
onBeforeUnmount(() => watcher?.disconnect())

// The tutor points at video moments such as [3:15]: play the video whose marker is there (else the first).
const players = new Map<number, { seek: (at: number) => void }>()
function setPlayer(blockId: number, el: unknown) {
  if (el) players.set(blockId, el as { seek: (at: number) => void })
  else players.delete(blockId)
}
function seekVideo(at: number) {
  const videos = blocks.value.filter(b => b.kind === 'video')
  const hit = videos.find(b => b.kind === 'video' && b.video.markers.some(m => Math.abs(m.at - at) < 1.5)) ?? videos[0]
  if (!hit) return
  document.getElementById(`block-${hit.id}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  players.get(hit.id)?.seek(at)
}
</script>

<template>
  <PlayerShell
    v-if="data"
    :title="data.title"
    :crumbs="crumbs"
    :wide-chips="!videoCount"
    @back="back"
  >
    <template #chips>
      <span
        v-if="videoCount"
        class="flex items-center gap-1.5 rounded-xl bg-elevated px-3 py-2 text-sm font-bold text-highlighted tabular"
      >
        <UIcon
          name="i-lucide-circle-play"
          class="size-4 text-primary"
        />
        {{ t('course.nVideos', { n: videoCount }) }}
      </span>
      <span class="flex items-center gap-1.5 rounded-xl bg-elevated px-3 py-2 text-sm font-bold text-highlighted tabular max-sm:hidden">
        <UIcon
          name="i-lucide-book-open"
          class="size-4 text-muted"
        />
        {{ data.number }} <span class="font-medium text-muted">/ {{ data.total }}</span>
      </span>
    </template>

    <div class="space-y-4 pb-24 sm:space-y-5">
      <!-- The lesson's heading card. -->
      <section class="space-y-2 rounded-2xl border border-default bg-default p-4 sm:p-7">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="me-1 text-2xl font-semibold tracking-tight text-highlighted sm:text-[1.65rem]">
            {{ t('g.map.lessonN', { n: data.number }) }}
          </h2>
          <UBadge
            v-if="data.draft"
            :label="t('les.draft')"
            color="neutral"
            variant="subtle"
          />
        </div>
        <MathText
          v-if="data.summary"
          :text="data.summary"
          class="text-toned"
        />
      </section>

      <!-- A premium lesson the student cannot open yet. -->
      <div
        v-if="data.locked"
        class="flex flex-col items-center gap-3 rounded-2xl border border-warning/30 bg-warning/8 px-6 py-12 text-center"
        data-testid="lesson-locked"
      >
        <span class="grid size-14 place-items-center rounded-full bg-warning/20 text-warning">
          <UIcon
            name="i-lucide-lock"
            class="size-7"
          />
        </span>
        <h2 class="text-lg font-bold text-highlighted">
          {{ t('les.lockedTitle') }}
        </h2>
        <p class="max-w-md text-sm text-muted">
          {{ t('les.lockedDesc') }}
        </p>
      </div>

      <UEmpty
        v-else-if="!blocks.length"
        icon="i-lucide-clapperboard"
        :title="t('les.soon')"
        :description="t('les.soonDesc')"
      />

      <LessonBlockCard
        v-for="(b, i) in blocks"
        :key="b.id"
        :ref="el => setPlayer(b.id, el)"
        :block="b"
        :step="i + 1"
        :start="data.positions[b.id] ?? 0"
        @progress="at => saveProgress(b.id, at)"
      />

      <div
        v-if="!data.locked && blocks.length"
        ref="end"
      >
        <UButton
          :label="t(`les.after.${next}`)"
          :icon="next === 'words' ? 'i-lucide-languages' : next === 'exercises' ? 'i-lucide-pencil-line' : 'i-lucide-check'"
          size="xl"
          block
          :loading="busy"
          data-testid="lecture-next"
          @click="go"
        />
      </div>
    </div>

    <TutorChat
      v-if="!data.locked && blocks.length"
      :place="{ ctx: 'lesson', lessonId: data.id }"
      :moments="hasVideo"
      shell
      @seek="seekVideo"
    />
  </PlayerShell>
</template>
