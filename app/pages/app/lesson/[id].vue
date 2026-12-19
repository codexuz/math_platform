<script setup lang="ts">
/**
 * One lesson: the teacher's videos (with problem markers), notes, files to download and exercises
 * from the question bank, in the order the teacher set. "Darsni tugatdim" marks it done (XP once).
 */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
const route = useRoute()
const toast = useToast()
const showError = useApiError()
const fx = useRewardFx()
const { start, busy } = useStart()
const id = computed(() => Number(route.params.id))
const { data, error } = await useFetch<LessonView>(() => `/api/lessons/${id.value}`, { query: { lang: locale } })
if (error.value) throw createError({ statusCode: error.value.statusCode ?? 404, statusMessage: 'Not found', fatal: true })
useSeoMeta({ title: () => data.value?.title ?? t('app.lessons'), robots: 'noindex' })

function saveProgress(blockId: number, at: number) {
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
// A step on the course page links to its block (#block-12); the page body scrolls on its own.
onMounted(() => {
  if (route.hash.startsWith('#block-')) nextTick(() => document.getElementById(route.hash.slice(1))?.scrollIntoView({ block: 'start', behavior: 'smooth' }))
})
const hasVideo = computed(() => data.value?.blocks.some(b => b.kind === 'video') ?? false)

// The tutor points at video moments such as [3:15]: play the video whose marker is there (else the first).
const players = new Map<number, { seek: (at: number) => void }>()
function setPlayer(blockId: number, el: unknown) {
  if (el) players.set(blockId, el as { seek: (at: number) => void })
  else players.delete(blockId)
}
function seekVideo(at: number) {
  const videos = (data.value?.blocks ?? []).filter(b => b.kind === 'video')
  const hit = videos.find(b => b.kind === 'video' && b.video.markers.some(m => Math.abs(m.at - at) < 1.5)) ?? videos[0]
  if (!hit) return
  document.getElementById(`block-${hit.id}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  players.get(hit.id)?.seek(at)
}
</script>

<template>
  <UDashboardPanel id="lesson">
    <template #header>
      <StudentNavbar :title="t('app.lessons')" />
    </template>

    <template #body>
      <div
        v-if="data"
        class="mx-auto w-full max-w-4xl space-y-6 pb-8"
      >
        <div class="space-y-3">
          <UButton
            :label="data.course.title"
            icon="i-lucide-arrow-left"
            :to="`/app/lessons/${data.course.slug}`"
            color="neutral"
            variant="link"
            class="-ms-2 max-w-full"
            :ui="{ label: 'truncate' }"
          />
          <div class="flex flex-wrap items-center gap-2 text-sm text-muted">
            <span class="font-semibold text-primary">{{ t('les.lessonN', { n: data.number, total: data.total }) }}</span>
            <template v-if="data.section">
              <span aria-hidden="true">·</span>
              <span>{{ data.section }}</span>
            </template>
            <UBadge
              v-if="data.draft"
              :label="t('les.draft')"
              color="neutral"
              variant="subtle"
              size="sm"
            />
            <UBadge
              v-if="data.done"
              icon="i-lucide-check"
              :label="t('les.done')"
              color="success"
              variant="subtle"
              size="sm"
              data-testid="lesson-done"
            />
          </div>
          <h1 class="text-2xl font-extrabold tracking-tight text-highlighted sm:text-3xl">
            {{ data.title }}
          </h1>
          <MathText
            v-if="data.summary"
            :text="data.summary"
            class="text-toned"
          />
        </div>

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
          v-else-if="!data.blocks.length"
          icon="i-lucide-clapperboard"
          :title="t('les.soon')"
          :description="t('les.soonDesc')"
        />

        <template
          v-for="b in data.blocks"
          :key="b.id"
        >
          <section
            v-if="b.kind === 'video'"
            :id="`block-${b.id}`"
            class="scroll-mt-6 space-y-2"
            :data-testid="`block-${b.id}`"
          >
            <h2
              v-if="b.title"
              class="font-bold text-highlighted"
            >
              {{ b.title }}
            </h2>
            <LessonVideo
              :ref="el => setPlayer(b.id, el)"
              :video="b.video"
              :start="data.positions[b.id] ?? 0"
              @progress="at => saveProgress(b.id, at)"
            />
          </section>

          <section
            v-else-if="b.kind === 'text'"
            :id="`block-${b.id}`"
            class="rounded-2xl border border-default bg-default p-5 text-[0.95rem]"
            :data-testid="`block-${b.id}`"
          >
            <MathText :text="b.body" />
          </section>

          <section
            v-else-if="b.kind === 'file'"
            :id="`block-${b.id}`"
            class="flex items-center gap-4 rounded-2xl border border-default bg-default p-4"
            :data-testid="`block-${b.id}`"
          >
            <span class="grid size-11 shrink-0 place-items-center rounded-xl bg-error/10 text-error">
              <UIcon
                :name="b.mime === 'application/pdf' ? 'i-lucide-file-text' : 'i-lucide-file'"
                class="size-6"
              />
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate font-semibold text-highlighted">
                {{ b.title }}
              </p>
              <p class="truncate text-xs text-muted">
                {{ b.name }}<template v-if="b.size">
                  · {{ formatBytes(b.size) }}
                </template>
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
          </section>

          <section
            v-else-if="b.kind === 'exercise'"
            :id="`block-${b.id}`"
            class="flex flex-col gap-4 rounded-2xl bg-primary/8 p-5 ring-1 ring-primary/15 sm:flex-row sm:items-center"
            :data-testid="`block-${b.id}`"
          >
            <span class="grid size-12 shrink-0 place-items-center rounded-xl bg-primary text-inverted">
              <UIcon
                name="i-lucide-pencil-line"
                class="size-6"
              />
            </span>
            <div class="min-w-0 flex-1">
              <p class="font-bold text-highlighted">
                {{ b.title || t('les.exercise') }}
              </p>
              <p class="text-sm text-muted">
                {{ t('les.exerciseDesc', { n: b.count }) }}
              </p>
            </div>
            <UButton
              :label="t('les.solve')"
              icon="i-lucide-play"
              size="lg"
              class="justify-center"
              :loading="busy === `ex${b.id}`"
              :data-testid="`exercise-${b.id}`"
              @click="start({ mode: 'lesson', lessonId: data.id, blockId: b.id }, `ex${b.id}`)"
            />
          </section>
        </template>

        <div
          v-if="!data.locked"
          class="flex flex-col gap-3 rounded-2xl border border-default bg-elevated/50 p-4 sm:flex-row sm:items-center"
        >
          <p class="flex-1 text-sm text-muted">
            <template v-if="data.done">
              {{ t('les.doneNote') }}
            </template>
            <template v-else>
              {{ hasVideo ? t('les.finishNote') : t('les.finishNoteText') }}
            </template>
          </p>
          <UButton
            v-if="data.topic"
            :label="t('les.practiseTopic')"
            icon="i-lucide-dumbbell"
            color="neutral"
            variant="outline"
            :loading="busy === 'topic'"
            @click="start({ mode: 'topic', topicId: data.topic.id }, 'topic')"
          />
          <UButton
            v-if="!data.done"
            ref="doneBtn"
            :label="t('les.complete')"
            icon="i-lucide-check"
            color="success"
            size="lg"
            class="justify-center"
            :loading="completing"
            data-testid="lesson-complete"
            @click="complete"
          />
        </div>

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
            :variant="data.done ? 'solid' : 'ghost'"
            data-testid="lesson-next"
          />
        </nav>
      </div>
      <TutorChat
        v-if="data && !data.locked && data.blocks.length"
        :place="{ ctx: 'lesson', lessonId: data.id }"
        :moments="hasVideo"
        @seek="seekVideo"
      />
    </template>
  </UDashboardPanel>
</template>
