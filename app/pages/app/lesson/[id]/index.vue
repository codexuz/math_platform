<script setup lang="ts">
/**
 * A topic's page, as Ziyoly's: a breadcrumb to its chapter, the title and one line about it,
 * "Mashg'ulotni boshlash" (the topic's problems, one at a time), a sample problem, the chapter's
 * topics with this one marked, and a link back to all of the course's topics. The topic's video
 * lesson is its own page (/app/lesson/:id/video), reached from the Video darslar tab or the
 * button here. Only the problems count: the topic is done once they are finished.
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

const courseUrl = computed(() => data.value ? `/app/lessons/${data.value.course.slug}` : '/app/lessons')
const chapterLabel = computed(() => data.value?.chapter.title ? t('topic.chapter', { n: data.value.chapter.n, title: data.value.chapter.title }) : null)
const crumbs = computed(() => {
  const d = data.value
  if (!d) return []
  return [{ label: t('app.lessons'), to: '/app/lessons' }, { label: d.course.title, to: courseUrl.value }, ...(chapterLabel.value ? [{ label: chapterLabel.value, to: courseUrl.value }] : [])]
})
const desc = computed(() => {
  const d = data.value
  if (!d) return ''
  return d.chapter.title
    ? t('topic.desc', { title: d.title, course: d.course.title, chapter: d.chapter.title })
    : t('topic.descNoChapter', { title: d.title, course: d.course.title })
})

const problems = computed(() => data.value && !data.value.locked && data.value.problems.count ? data.value.problems : null)
const last = computed(() => problems.value?.try ?? null)
/** The start button: a new go, the open one (the server resumes it), or a new one after a finished go. */
const startLabel = computed(() => last.value && !last.value.finished ? t('topic.resume', { done: last.value.answered, total: last.value.total }) : last.value ? t('topic.retry') : t('topic.start'))
function solve() {
  if (!data.value) return
  start({ mode: 'lesson', lessonId: data.value.id, ...(last.value?.finished ? { again: true } : {}) }, 'problems')
}
const hasVideo = computed(() => data.value?.blocks.some(b => b.kind === 'video') ?? false)
/** The sample problem's text: blanks show as a line, as there is nothing to type into here. */
const sampleStem = computed(() => data.value?.sample?.stem.replace(/\{\{\d+\}\}/g, ' … ') ?? '')
</script>

<template>
  <PlayerShell
    v-if="data"
    :title="keepTogether(data.course.title)"
    width="4xl"
    @back="navigateTo(courseUrl)"
  >
    <div class="space-y-8 pb-20 sm:space-y-10">
      <header class="space-y-4">
        <nav
          :aria-label="t('player.where')"
          class="-mt-1"
        >
          <ol class="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-muted">
            <li
              v-for="(c, i) in crumbs"
              :key="i"
              class="flex min-w-0 items-center gap-1.5"
            >
              <UIcon
                v-if="i"
                name="i-lucide-chevron-right"
                class="size-3.5 shrink-0"
                aria-hidden="true"
              />
              <NuxtLink
                :to="c.to"
                class="truncate hover:text-highlighted"
              >{{ c.label }}</NuxtLink>
            </li>
          </ol>
        </nav>
        <div class="flex flex-wrap items-center gap-2">
          <UIcon
            v-if="data.assessment"
            name="i-lucide-flag"
            class="size-7 text-primary"
          />
          <h2 class="text-3xl font-bold tracking-tight text-balance text-highlighted sm:text-4xl">
            {{ keepTogether(data.title) }}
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
        <p class="max-w-2xl text-pretty text-toned">
          {{ desc }}
        </p>
        <MathText
          v-if="data.summary"
          :text="data.summary"
          class="max-w-2xl text-toned"
        />

        <!-- A premium topic the student cannot open yet. -->
        <div
          v-if="data.locked"
          class="flex max-w-2xl items-start gap-3 rounded-2xl border border-warning/30 bg-warning/8 p-4"
          data-testid="lesson-locked"
        >
          <UIcon
            name="i-lucide-lock"
            class="mt-0.5 size-5 shrink-0 text-warning"
          />
          <div>
            <p class="font-semibold text-highlighted">
              {{ t('les.lockedTitle') }}
            </p>
            <p class="text-sm text-muted">
              {{ t('les.lockedDesc') }}
            </p>
          </div>
        </div>
        <p
          v-else-if="!problems"
          class="text-sm font-medium text-muted"
        >
          {{ t('topic.noProblems') }}
        </p>

        <div class="flex flex-wrap items-center gap-3 pt-1">
          <UButton
            v-if="problems"
            :label="startLabel"
            trailing-icon="i-lucide-chevron-right"
            size="xl"
            :loading="busy === 'problems'"
            data-testid="problems-go"
            @click="solve"
          />
          <UButton
            v-if="hasVideo || (data.locked && data.durationSec)"
            :label="t('topic.video')"
            icon="i-lucide-circle-play"
            :to="`/app/lesson/${data.id}/video`"
            size="xl"
            color="neutral"
            variant="outline"
            data-testid="topic-video"
          />
        </div>
        <p
          v-if="last?.finished"
          class="text-sm font-semibold text-success"
          data-testid="problems-status"
        >
          {{ t('topic.last', { correct: last.correct, total: last.total }) }}
        </p>
      </header>

      <!-- Namunaviy savol: the first problem, without its choices. -->
      <section
        v-if="data.sample && problems"
        class="space-y-3"
        data-testid="sample"
      >
        <h3 class="text-xl font-bold text-highlighted">
          {{ t('topic.sample') }}
        </h3>
        <div class="space-y-5 rounded-2xl border border-default bg-default p-5 sm:p-7">
          <MathText
            :text="sampleStem"
            class="text-[1.05rem] text-default"
          />
          <QuestionFigure
            v-if="data.sample.figure"
            :figure="data.sample.figure"
          />
          <UButton
            :label="startLabel"
            trailing-icon="i-lucide-chevron-right"
            size="xl"
            :loading="busy === 'problems'"
            @click="solve"
          />
        </div>
      </section>

      <!-- The chapter's topics, this one marked. -->
      <section
        v-if="data.chapter.topics.length > 1"
        class="space-y-3"
        data-testid="chapter-topics"
      >
        <h3 class="text-xl font-bold text-highlighted">
          {{ data.chapter.title ? t('topic.inChapter', { title: data.chapter.title }) : t('topic.topics') }}
        </h3>
        <ol class="divide-y divide-default overflow-hidden rounded-2xl border border-default bg-default">
          <li
            v-for="(x, k) in data.chapter.topics"
            :key="x.id"
          >
            <NuxtLink
              :to="`/app/lesson/${x.id}`"
              class="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-elevated/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
              :class="x.id === data.id ? 'bg-elevated font-semibold text-highlighted' : 'text-default'"
              :aria-current="x.id === data.id ? 'page' : undefined"
              :data-testid="`chapter-topic-${x.id}`"
            >
              <span
                class="grid size-8 shrink-0 place-items-center rounded-full border text-xs font-semibold tabular"
                :class="x.done ? 'border-success bg-success text-inverted' : x.id === data.id ? 'border-transparent text-toned' : 'border-default text-muted'"
              >
                <UIcon
                  v-if="x.done"
                  name="i-lucide-check"
                  class="size-4 stroke-3"
                />
                <UIcon
                  v-else-if="x.assessment"
                  name="i-lucide-flag"
                  class="size-4"
                />
                <template v-else>{{ k + 1 }}</template>
              </span>
              <span class="min-w-0 flex-1">{{ keepTogether(x.title) }}</span>
            </NuxtLink>
          </li>
        </ol>
      </section>

      <NuxtLink
        :to="courseUrl"
        class="inline-flex items-center gap-1 font-semibold text-highlighted hover:text-primary"
        data-testid="all-topics"
      >
        {{ t('topic.all', { course: data.course.title }) }}
        <UIcon
          name="i-lucide-chevron-right"
          class="size-4"
        />
      </NuxtLink>
    </div>
  </PlayerShell>
</template>
