<script setup lang="ts">
/**
 * A topic's video lesson, in the focused player as on Ziyoly: the teacher's videos (with problem
 * markers), notes and files, each in its own card, then the topic's problems: their card opens the
 * problem player (one problem at a time, each with a video for its type). Only the problems count:
 * the topic is done once they are finished; watching the videos is remembered but marks nothing.
 */
definePageMeta({ layout: false, middleware: 'auth' })
const { t, locale } = useI18n()
const route = useRoute()
const { start, busy } = useStart()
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
const hasVideo = computed(() => blocks.value.some(b => b.kind === 'video'))

const problems = computed(() => data.value && !data.value.locked && data.value.problems.count ? data.value.problems : null)
const problemsDone = computed(() => !!data.value?.done)
/** The bar shows the problems only: how many of the latest try are answered. */
const progress = computed(() => {
  const p = problems.value
  if (!p) return null
  const value = p.try ? (p.try.finished ? p.try.total : p.try.answered) : 0
  const max = p.try?.total || p.count
  return { value, max, label: t('course.continue', { done: value, total: max }) }
})

const crumbs = computed(() => {
  const d = data.value
  if (!d) return []
  return [{ label: d.course.title, to: `/app/lessons/${d.course.slug}` }, ...(d.section ? [{ label: d.section }] : []), { label: d.title }]
})
const back = () => navigateTo(data.value ? `/app/lessons/${data.value.course.slug}` : '/app/lessons')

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

/** Opens the topic's problems: the open try if there is one (the server resumes it), else a new one. */
function solve(again = false) {
  if (!data.value) return
  start({ mode: 'lesson', lessonId: data.value.id, ...(again ? { again: true } : {}) }, 'problems')
}
const KIND_ICON: Record<BlockKind, string> = { video: 'i-lucide-circle-play', text: 'i-lucide-notebook-text', file: 'i-lucide-paperclip' }
const blockTitle = (b: LessonBlockView) => b.kind === 'text' ? t('les.step.text') : b.title || t(`les.step.${b.kind}`)
</script>

<template>
  <PlayerShell
    v-if="data"
    :title="data.title"
    :crumbs="crumbs"
    :progress="progress"
    @back="back"
  >
    <template #chips>
      <span
        v-if="problems"
        class="flex items-center gap-1.5 rounded-xl bg-elevated px-3 py-2 text-sm font-bold tabular"
        :class="problemsDone ? 'text-success' : 'text-highlighted'"
      >
        <UIcon
          :name="problemsDone ? 'i-lucide-check' : 'i-lucide-pencil-line'"
          class="size-4"
          :class="problemsDone ? '' : 'text-primary'"
        />
        {{ t('les.nProblems', { n: problems.count }) }}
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
            {{ t('course.topicN', { n: data.number }) }}
          </h2>
          <UBadge
            v-if="data.draft"
            :label="t('les.draft')"
            color="neutral"
            variant="subtle"
          />
          <UBadge
            v-if="data.done"
            icon="i-lucide-check"
            :label="t('les.done')"
            color="success"
            variant="subtle"
            data-testid="lesson-done"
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
        v-else-if="!blocks.length && !problems"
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

      <!-- The topic's problems: a separate set, played one at a time, each with its own video. -->
      <section
        v-if="problems"
        id="problems"
        class="scroll-mt-24 space-y-4 rounded-2xl border border-primary/25 bg-primary/5 p-4 sm:p-6"
        data-testid="problems"
      >
        <div class="flex items-center gap-3">
          <span
            class="grid size-10 shrink-0 place-items-center rounded-full"
            :class="problemsDone ? 'bg-success text-inverted' : 'bg-primary text-inverted'"
          >
            <UIcon
              :name="problemsDone ? 'i-lucide-check' : 'i-lucide-pencil-line'"
              class="size-5"
            />
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-xs font-semibold tracking-wide text-muted uppercase">
              {{ t('player.stepN', { n: blocks.length + 1 }) }} · {{ t('les.nProblems', { n: problems.count }) }}
            </p>
            <h3 class="truncate text-lg font-semibold text-highlighted">
              {{ t('course.problems') }}
            </h3>
          </div>
        </div>
        <div class="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div class="min-w-0 flex-1 space-y-1">
            <p class="text-sm text-toned">
              {{ t('course.problemsDesc', { n: problems.count }) }}
            </p>
            <p
              v-if="problems.try"
              class="text-sm font-semibold"
              :class="problems.try.finished ? 'text-success' : 'text-primary'"
              data-testid="problems-status"
            >
              {{ problems.try.finished ? t('course.lastTry', { correct: problems.try.correct, total: problems.try.total }) : t('course.continue', { done: problems.try.answered, total: problems.try.total }) }}
            </p>
          </div>
          <UButton
            v-if="problems.try?.finished"
            :label="t('course.retry')"
            icon="i-lucide-rotate-ccw"
            color="neutral"
            variant="outline"
            size="lg"
            class="justify-center"
            :loading="busy === 'problems'"
            data-testid="problems-go"
            @click="solve(true)"
          />
          <UButton
            v-else
            :label="problems.try ? t('course.resume') : t('course.solve')"
            icon="i-lucide-play"
            size="lg"
            class="justify-center sm:min-w-44"
            :loading="busy === 'problems'"
            data-testid="problems-go"
            @click="solve()"
          />
        </div>
      </section>

      <nav
        class="flex items-center justify-between gap-2"
        :aria-label="t('les.nav')"
      >
        <UButton
          v-if="data.prev"
          :label="t('les.prev')"
          icon="i-lucide-chevron-left"
          :to="`/app/lesson/${data.prev}`"
          color="neutral"
          variant="ghost"
        />
        <span v-else />
        <UButton
          v-if="data.next"
          :label="t('les.next')"
          trailing-icon="i-lucide-chevron-right"
          :to="`/app/lesson/${data.next}`"
          color="neutral"
          variant="ghost"
        />
      </nav>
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
