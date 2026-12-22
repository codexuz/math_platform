<script setup lang="ts">
/**
 * A lesson's lecture in the focused player: the teacher's videos (with markers), notes and files,
 * each in its own card, then a button to the lesson's games or problems. Where each video stopped is
 * remembered; the button at the end marks the lecture gone through.
 */
definePageMeta({
  layout: false,
  middleware: ['auth', (_, from) => { useState<string | null>('lecture-from').value = from.path.startsWith('/app/lessons') ? from.fullPath : null }]
})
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

/** Back to where the student came from: the path, or the course's Video darslar tab. */
const from = useState<string | null>('lecture-from', () => null)
const tabUrl = computed(() => from.value?.startsWith('/app/lessons') || !data.value ? from.value ?? '/app/lessons' : '/app')
const crumbs = computed(() => data.value ? [{ label: data.value.course.title, to: tabUrl.value }, { label: data.value.title }] : [])
const back = () => navigateTo(tabUrl.value)

// What follows the lecture: the lesson's games, else its problems, else back to the path.
const { start, busy } = useStart()
const showError = useApiError()
const next = computed(() => data.value?.games ? 'games' : data.value?.problems ? 'problems' : 'done')
async function go() {
  if (!data.value) return
  try {
    await $fetch(`/api/lessons/${id.value}/progress`, { method: 'POST', body: { done: true } })
  } catch (e) {
    return showError(e)
  }
  if (next.value === 'games') return navigateTo(`/app/play/${id.value}`)
  if (next.value === 'problems') return start({ mode: 'lesson', lessonId: id.value })
  return navigateTo(tabUrl.value)
}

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

const KIND_ICON: Record<BlockKind, string> = { video: 'i-lucide-circle-play', text: 'i-lucide-notebook-text', file: 'i-lucide-paperclip' }
const blockTitle = (b: LessonBlockView) => b.kind === 'text' ? t('les.step.text') : b.title || t(`les.step.${b.kind}`)
</script>

<template>
  <PlayerShell
    v-if="data"
    :title="data.title"
    :crumbs="crumbs"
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

      <section
        v-for="(b, i) in blocks"
        :id="`block-${b.id}`"
        :key="b.id"
        class="scroll-mt-24 space-y-4 rounded-2xl border border-default bg-default p-4 sm:p-6"
        :data-testid="`block-${b.id}`"
      >
        <!-- The card's heading, like Ziyoly's "Savol N": the step and what it is. -->
        <div class="flex items-center gap-3">
          <span
            class="grid size-10 shrink-0 place-items-center rounded-full bg-elevated text-toned"
          >
            <UIcon
              :name="KIND_ICON[b.kind]"
              class="size-5"
            />
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-xs font-semibold tracking-wide text-muted uppercase">
              {{ t('player.stepN', { n: i + 1 }) }} · {{ t(`les.step.${b.kind}`) }}
            </p>
            <h3 class="truncate text-lg font-semibold text-highlighted">
              {{ blockTitle(b) }}
            </h3>
          </div>
        </div>

        <LessonVideo
          v-if="b.kind === 'video'"
          :ref="el => setPlayer(b.id, el)"
          :video="b.video"
          :start="data.positions[b.id] ?? 0"
          @progress="at => saveProgress(b.id, at)"
        />

        <MathText
          v-else-if="b.kind === 'text'"
          :text="b.body"
          class="text-[0.95rem]"
        />

        <div
          v-else-if="b.kind === 'file'"
          class="flex items-center gap-4 rounded-xl bg-elevated/60 p-3"
        >
          <span class="grid size-11 shrink-0 place-items-center rounded-xl bg-error/10 text-error">
            <UIcon
              :name="b.mime === 'application/pdf' ? 'i-lucide-file-text' : 'i-lucide-file'"
              class="size-6"
            />
          </span>
          <div class="min-w-0 flex-1">
            <p class="truncate font-semibold text-highlighted">
              {{ b.name }}
            </p>
            <p
              v-if="b.size"
              class="text-xs text-muted"
            >
              {{ formatBytes(b.size) }}
            </p>
          </div>
          <template v-if="b.url">
            <UButton
              v-if="b.mime === 'application/pdf'"
              :label="t('les.open')"
              icon="i-lucide-external-link"
              :to="b.url"
              target="_blank"
              color="neutral"
              variant="outline"
              class="max-sm:hidden"
            />
            <UButton
              :label="t('les.download')"
              icon="i-lucide-download"
              :to="`${b.url}?download`"
              external
              download
              color="neutral"
              variant="soft"
              :data-testid="`download-${b.id}`"
            />
          </template>
        </div>
      </section>

      <UButton
        v-if="!data.locked && blocks.length"
        :label="t(`les.after.${next}`)"
        :icon="next === 'games' ? 'i-lucide-blocks' : next === 'problems' ? 'i-lucide-pencil-line' : 'i-lucide-check'"
        size="xl"
        block
        :loading="!!busy"
        data-testid="lecture-next"
        @click="go"
      />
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
