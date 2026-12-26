<script setup lang="ts">
/** The path: a level of the learner's course as a trail of blocks, opened at what to play next (the app's first tab). */
import { pathRows } from '#shared/look'
import { whenText } from '#shared/utils/when'

definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
useSeoMeta({ title: () => t('g.tabs.map'), robots: 'noindex' })
const { data, error, refresh } = await useFetch<PathView>('/api/path', { key: 'path', query: { lang: locale } })
const { data: game } = useGame()
const showError = useApiError()
const rows = computed(() => pathRows(data.value?.units ?? []))

const root = ref<HTMLElement | null>(null)
/** Brings the step to play next into view. */
async function toNext() {
  await nextTick()
  root.value?.querySelector('[data-next]')?.scrollIntoView({ block: 'center' })
}

/**
 * The stories lie over the top of the trail: they slide away while the learner goes down it and come
 * back on the way up, so they are in reach wherever the trail opens.
 */
const stories = ref(true)
const hasStories = ref(false)
let was = 0
let still = 0
function onScroll(e: Event) {
  const el = e.target as HTMLElement
  const d = el.scrollTop - was
  if (Date.now() < still || Math.abs(d) > 8) was = el.scrollTop
  if (Date.now() >= still && Math.abs(d) > 8) stories.value = d < 0
}
/** News comes once the page stands. */
const notice = useNotice()
const route = useRoute()
onMounted(async () => {
  still = Date.now() + 700
  await fromLink()
  await toNext()
  await notice.show('home')
})
/** A link to one course (news, a story): the path opens on it. */
async function fromLink() {
  const course = Number(route.query.course)
  if (!course) return
  if (data.value?.courses.some(c => c.id === course)) await show(course)
  await navigateTo('/app', { replace: true })
}
watch(() => route.query.course, (c) => { if (c && route.path === '/app') fromLink() })

const picking = ref(false)
async function show(courseId: number, levelId?: number) {
  picking.value = false
  if (courseId === data.value?.course.id && (!levelId || levelId === data.value.level)) return
  try {
    await $fetch('/api/path/course', { method: 'PUT', body: { courseId, levelId } })
    await Promise.all([refresh(), refreshNuxtData('me')])
    await toNext()
  } catch (e) {
    showError(e)
  }
}

const step = ref<PathLesson | null>(null)
const note = ref<{ title: string, text: string, chest?: PathUnit['chest'] } | null>(null)
const noteOpen = ref(false)
function tell(n: NonNullable<typeof note.value>) {
  note.value = n
  noteOpen.value = true
}
function onStep(l: PathLesson) {
  if (l.premium || l.state === 'locked') return tell({ title: l.title, text: l.premium ? t('g.map.premium') : l.why === 'date' && l.opensAt ? t('hub.opens', { at: whenText(l.opensAt, locale.value) }) : t('g.map.locked') })
  // A lesson has a page of its own; a review of nothing but practice starts at once, else its sheet says what it holds.
  if (l.kind === 'lesson') navigateTo(`/app/lesson/${l.id}`)
  else if (l.parts.games && !l.parts.problems) navigateTo(`/app/play/${l.id}`)
  else step.value = l
}
async function onChest(u: PathUnit) {
  if (u.chest !== 'ready') return tell({ title: t('g.map.chest'), text: t(u.chest === 'taken' ? 'g.missions.taken' : 'g.map.chestLocked'), chest: u.chest })
  try {
    const { coins } = await $fetch<{ coins: number }>('/api/path/chest', { method: 'POST', body: { unitId: u.id } })
    useSfx().play('coin')
    tell({ title: t('g.map.chestGot', { n: coins }), text: t('g.map.chest'), chest: 'taken' })
    await Promise.all([refresh(), refreshGame()])
  } catch (e) {
    showError(e)
    await refresh()
  }
}
</script>

<template>
  <UDashboardPanel
    id="path"
    :ui="{ body: 'p-0 sm:p-0' }"
    @scroll.capture="onScroll"
  >
    <template #header>
      <StudentNavbar :title="t('g.tabs.map')">
        <template #lead>
          <button
            v-if="data"
            type="button"
            class="flex h-12 min-w-0 items-center gap-2 rounded-xl px-2 focus-visible:outline-2 focus-visible:outline-primary active:opacity-70"
            :aria-label="`${t('g.map.courses')} ${data.course.title}`"
            aria-haspopup="dialog"
            data-testid="pick-course"
            @click="picking = true"
          >
            <CourseSign
              :emoji="data.course.emoji"
              size="lg"
            />
            <span class="truncate text-lg font-extrabold text-highlighted">{{ data.course.title }}</span>
            <UIcon
              name="i-lucide-chevron-down"
              class="size-5 shrink-0 text-muted"
            />
          </button>
          <NuxtLink
            v-if="data"
            to="/app/courses"
            class="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-primary active:opacity-70"
            :aria-label="`${t('hub.courses')}, ${percentOf(data.course.done, data.course.lessons)}%`"
            data-testid="course-percent"
          >
            <ProgressRing
              :percent="percentOf(data.course.done, data.course.lessons)"
              :size="40"
            />
          </NuxtLink>
        </template>
      </StudentNavbar>
    </template>

    <template #body>
      <div
        ref="root"
        class="flex justify-center gap-8 xl:px-8"
      >
        <div class="w-full max-w-[560px] pb-8">
          <StoriesBar
            class="sticky top-0 z-30 border-b border-default bg-default px-4 py-2 transition-transform duration-300 ease-out"
            :class="stories ? '' : '-translate-y-full'"
            @shown="on => hasStories = on"
          />
          <PathLevelTabs
            v-if="data && data.levels.length > 1"
            :levels="data.levels"
            :current="data.level"
            class="sticky z-20 bg-default transition-[top] duration-300 ease-out"
            :class="stories && hasStories ? 'top-[6.75rem]' : 'top-0'"
            @pick="l => show(data!.course.id, l.id)"
          />
          <PathUnit
            v-for="r in rows"
            :key="r.unit.id"
            v-bind="r"
            @step="onStep"
            @chest="onChest"
          />
          <div
            v-if="!rows.length"
            class="flex flex-col items-center gap-4 px-6 py-16 text-center text-muted"
          >
            <img
              src="/img/empty.webp"
              alt=""
              class="size-32 object-contain"
            >
            <p>{{ error && error.statusCode !== 404 ? t('err.generic') : t('g.map.empty') }}</p>
            <UButton
              v-if="error && error.statusCode !== 404"
              :label="t('g.common.retry')"
              @click="() => refresh()"
            />
          </div>

          <div
            v-if="data?.due"
            class="pointer-events-none sticky bottom-0 z-20 flex justify-center pb-2 max-lg:bottom-2 lg:bottom-4"
          >
            <UButton
              :label="t('g.map.due', { n: data.due })"
              icon="i-lucide-rotate-ccw"
              size="lg"
              class="pointer-events-auto"
              :to="`/app/play/review?course=${data.course.id}`"
              data-testid="due"
            />
          </div>
        </div>

        <!-- Large screens have room for the day's missions beside the path. -->
        <aside
          v-if="game"
          class="sticky top-6 hidden w-80 shrink-0 space-y-5 self-start py-6 xl:block"
        >
          <StreakCard :game="game" />
          <section class="space-y-3">
            <h2 class="text-lg text-highlighted">
              {{ t('g.missions.today') }}
            </h2>
            <div class="rounded-2xl border-2 border-accented bg-default p-4">
              <QuestList :quests="game.quests" />
            </div>
          </section>
        </aside>
      </div>

      <PathCourseSheet
        v-model:open="picking"
        :courses="data?.courses ?? []"
        :current="data?.course.id ?? null"
        @pick="c => show(c.id)"
      />
      <PathStepSheet v-model:step="step" />
      <BottomSheet
        v-model:open="noteOpen"
        :title="note?.title ?? ''"
        title-hidden
      >
        <div
          class="flex flex-col items-center gap-3 py-2 text-center"
          data-testid="note"
        >
          <PathChest
            v-if="note?.chest"
            :state="note.chest"
            :size="130"
          />
          <img
            v-else
            src="/img/mascot-think.webp"
            alt=""
            class="size-28 object-contain"
          >
          <p class="text-xl font-extrabold text-highlighted">
            {{ note?.title }}
          </p>
          <p class="text-muted">
            {{ note?.text }}
          </p>
        </div>
        <UButton
          :label="t('g.play.got')"
          size="xl"
          block
          data-testid="note-ok"
          @click="noteOpen = false"
        />
      </BottomSheet>
    </template>
  </UDashboardPanel>
</template>
