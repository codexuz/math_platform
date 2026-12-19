<script setup lang="ts">
/**
 * A video lesson, in the focused player as on Ziyoly: the teacher's videos (with problem markers),
 * notes and files, each in its own card. The exercise is a separate set of problems: its card
 * opens the problem player (one problem at a time, each with a video for its type). "Darsni
 * tugatish" marks the lesson done (XP once).
 */
definePageMeta({ layout: false, middleware: 'auth' })
const { t, locale } = useI18n()
const route = useRoute()
const toast = useToast()
const showError = useApiError()
const fx = useRewardFx()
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

const completing = ref(false)
const doneBtn = ref<{ $el?: HTMLElement } | null>(null)
async function complete() {
  if (!data.value || data.value.done) return
  completing.value = true
  try {
    const r = await $fetch<{ xp: number }>(`/api/lessons/${id.value}/complete`, { method: 'POST' })
    data.value.done = true
    if (r.xp > 0) {
      fx.reserve('xp', r.xp)
      nextTick(() => fx.flyXp(doneBtn.value?.$el ?? null, r.xp, { reserved: true }))
    }
    toast.add({ title: t('les.completed'), description: r.xp ? `+${r.xp} XP` : undefined, icon: 'i-lucide-party-popper', color: 'success' })
    refreshGame()
  } catch (e) {
    showError(e)
  } finally {
    completing.value = false
  }
}
// A step on the course page links to its block (#block-12).
onMounted(() => {
  if (route.hash.startsWith('#block-')) nextTick(() => document.getElementById(route.hash.slice(1))?.scrollIntoView({ block: 'start', behavior: 'smooth' }))
})
const blocks = computed(() => data.value?.blocks ?? [])
const hasVideo = computed(() => blocks.value.some(b => b.kind === 'video'))

/** A block counts once its video is (nearly) watched or its exercise finished; notes and files on sight. */
function blockDone(b: LessonBlockView) {
  if (data.value?.done) return true
  if (b.kind === 'video') {
    const d = b.video.durationSec
    return !!d && (data.value?.positions[b.id] ?? 0) >= d * 0.9
  }
  if (b.kind === 'exercise') return !!b.attempt?.finished
  return true
}
const doneCount = computed(() => blocks.value.filter(blockDone).length)
/** Videos and exercises get a check once done; notes and files keep their icon. */
const checked = (b: LessonBlockView) => (b.kind === 'video' || b.kind === 'exercise') && blockDone(b)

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

/** Opens the exercise's problems: the open try if there is one, else a new one. */
function solve(b: Extract<LessonBlockView, { kind: 'exercise' }>, again = false) {
  if (!data.value) return
  if (b.attempt && !b.attempt.finished && !again) return navigateTo(`/app/practice/${b.attempt.id}`)
  start({ mode: 'lesson', lessonId: data.value.id, blockId: b.id }, `ex${b.id}`)
}
const KIND_ICON: Record<BlockKind, string> = { video: 'i-lucide-circle-play', text: 'i-lucide-notebook-text', file: 'i-lucide-paperclip', exercise: 'i-lucide-pencil-line' }
const blockTitle = (b: LessonBlockView) => {
  if (b.kind === 'text') return t('les.step.text')
  if (b.kind === 'exercise') return b.title || t('les.exercise')
  return b.title || t(`les.step.${b.kind}`)
}
</script>

<template>
  <PlayerShell
    v-if="data"
    :title="data.title"
    :crumbs="crumbs"
    :progress="{ value: doneCount, max: blocks.length || 1, label: t('les.doneOf', { done: doneCount, total: blocks.length }) }"
    @back="back"
  >
    <template #chips>
      <span
        class="flex items-center gap-1.5 rounded-xl bg-elevated px-3 py-2 text-sm font-bold tabular"
        :class="data.done ? 'text-success' : 'text-highlighted'"
        :aria-label="t('player.lessonXp')"
        data-xp-target
      >
        <UIcon
          :name="data.done ? 'i-lucide-check' : 'i-lucide-zap'"
          class="size-4"
          :class="data.done ? '' : 'text-warning'"
        />
        <template v-if="data.done">{{ t('les.done') }}</template>
        <template v-else>+{{ LESSON_XP }} <span class="font-medium text-muted">XP</span></template>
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
            {{ t('les.lessonNo', { n: data.number }) }}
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
        v-else-if="!blocks.length"
        icon="i-lucide-clapperboard"
        :title="t('les.soon')"
        :description="t('les.soonDesc')"
      />

      <section
        v-for="(b, i) in blocks"
        :id="`block-${b.id}`"
        :key="b.id"
        class="scroll-mt-24 space-y-4 rounded-2xl border p-4 sm:p-6"
        :class="b.kind === 'exercise' ? 'border-primary/25 bg-primary/5' : 'border-default bg-default'"
        :data-testid="`block-${b.id}`"
      >
        <!-- The card's heading, like Ziyoly's "Savol N": the step, what it is, and a check once done. -->
        <div class="flex items-center gap-3">
          <span
            class="grid size-10 shrink-0 place-items-center rounded-full"
            :class="checked(b) ? 'bg-success text-inverted' : b.kind === 'exercise' ? 'bg-primary text-inverted' : 'bg-elevated text-toned'"
          >
            <UIcon
              :name="checked(b) ? 'i-lucide-check' : KIND_ICON[b.kind]"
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

        <!-- The exercise: a separate set of problems, played one at a time. -->
        <div
          v-else-if="b.kind === 'exercise'"
          class="flex flex-col gap-4 sm:flex-row sm:items-center"
        >
          <div class="min-w-0 flex-1 space-y-1">
            <p class="text-sm text-toned">
              {{ t('les.exerciseDesc', { n: b.count }) }}
            </p>
            <p
              v-if="b.attempt"
              class="text-sm font-semibold"
              :class="b.attempt.finished ? 'text-success' : 'text-primary'"
              :data-testid="`exercise-status-${b.id}`"
            >
              {{ t('player.lastTry') }}:
              {{ b.attempt.finished ? t('player.score', { correct: b.attempt.correct, total: b.attempt.total }) : t('player.inProgress') }}
            </p>
          </div>
          <UButton
            v-if="b.attempt?.finished"
            :label="t('player.retry')"
            icon="i-lucide-rotate-ccw"
            color="neutral"
            variant="outline"
            size="lg"
            class="justify-center"
            :loading="busy === `ex${b.id}`"
            :data-testid="`exercise-${b.id}`"
            @click="solve(b, true)"
          />
          <UButton
            v-else
            :label="b.attempt ? t('player.resume') : t('les.start')"
            icon="i-lucide-play"
            size="lg"
            class="justify-center sm:min-w-40"
            :loading="busy === `ex${b.id}`"
            :data-testid="`exercise-${b.id}`"
            @click="solve(b)"
          />
        </div>
      </section>

      <!-- Finishing: a big 3D button in the middle, as Ziyoly's "Javobni yuborish". -->
      <section
        v-if="!data.locked && blocks.length"
        class="flex flex-col items-center gap-4 rounded-2xl border border-default bg-default p-5 text-center sm:p-7"
      >
        <p class="max-w-md text-sm text-muted">
          <template v-if="data.done">
            {{ t('les.doneNote') }}
          </template>
          <template v-else>
            {{ hasVideo ? t('les.finishNote') : t('les.finishNoteText') }}
          </template>
        </p>
        <div class="flex w-full flex-col justify-center gap-2 sm:w-auto sm:flex-row">
          <UButton
            v-if="!data.done"
            ref="doneBtn"
            :label="t('player.finishLesson')"
            icon="i-lucide-check"
            color="success"
            size="xl"
            class="justify-center sm:min-w-56"
            :loading="completing"
            data-testid="lesson-complete"
            @click="complete"
          />
          <UButton
            v-else-if="data.next"
            :label="t('player.nextLesson')"
            trailing-icon="i-lucide-arrow-right"
            :to="`/app/lesson/${data.next}`"
            size="xl"
            class="justify-center sm:min-w-56"
            data-testid="lesson-next"
          />
          <UButton
            v-if="data.topic"
            :label="t('les.practiseTopic')"
            icon="i-lucide-dumbbell"
            color="neutral"
            variant="outline"
            size="xl"
            class="justify-center"
            :loading="busy === 'topic'"
            @click="start({ mode: 'topic', topicId: data.topic.id }, 'topic')"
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
          v-if="data.next && !data.done"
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
