<script setup lang="ts">
/**
 * A lesson: its name and how much of it is done, then its parts one under another (the lecture, the
 * words, the exercises) with Böta saying what comes next. Once everything is done it says so.
 */
import { whenText } from '#shared/utils/when'

definePageMeta({ layout: false, middleware: 'auth' })
const { t, locale } = useI18n()
const id = Number(useRoute().params.id)
const { data, error } = await useFetch<LessonHub>(`/api/lessons/${id}/hub`, { query: { lang: locale } })
if (error.value) throw createError({ statusCode: error.value.statusCode ?? 404, statusMessage: error.value.statusMessage ?? 'Not found', fatal: true })
useSeoMeta({ title: () => data.value?.title ?? '', robots: 'noindex' })
useHead({ bodyAttrs: { class: 'game' } })

const passed = computed(() => data.value!.exercises.filter(x => x.state === 'passed').length)
const parts = computed(() => {
  const d = data.value!
  const all = d.exercises.length
  return [
    ...(d.theory ? [{ key: 'theory', icon: d.theory.videos ? 'i-lucide-play' : 'i-lucide-book-open', done: d.theory.seen, share: d.theory.seen ? 1 : 0, sub: [...(d.theory.videos ? [t('les.nVideos', { n: d.theory.videos })] : []), ...(d.theory.notes ? [t('hub.notes')] : []), ...(d.theory.files ? [t('hub.nFiles', { n: d.theory.files })] : [])].join(', '), note: d.theory.seen ? t('hub.seen') : null }] : []),
    ...(d.vocabulary ? [{ key: 'vocabulary', icon: 'i-lucide-languages', done: d.vocabulary.seen, share: d.vocabulary.seen ? 1 : 0, sub: t('hub.nWords', { n: d.vocabulary.words }), note: d.vocabulary.seen ? t('hub.learned') : null }] : []),
    ...(all ? [{ key: 'exercises', icon: 'i-lucide-pencil-line', done: passed.value === all, share: passed.value / all, sub: t('les.doneOf', { done: passed.value, total: all }), note: null }] : [])
  ]
})
/** The part to do next. */
const now = computed(() => (data.value!.done ? null : parts.value.find(p => !p.done)?.key ?? null))
const says = computed(() => t(`hub.say.${data.value!.done ? 'done' : now.value === 'vocabulary' ? 'words' : now.value === 'exercises' ? (passed.value ? 'more' : 'exercises') : 'theory'}`))
const late = computed(() => !!data.value!.dueAt && new Date(data.value!.dueAt).getTime() < Date.now() && !data.value!.done)
const nextUrl = computed(() => (data.value!.next?.kind === 'lesson' ? `/app/lesson/${data.value!.next.id}` : '/app'))

const { settled } = useSettled()
const cheer = ref(false)
const won = ref<typeof settled.value>(null)
const fx = useRewardFx()
onMounted(() => {
  if (!settled.value) return
  won.value = settled.value
  settled.value = null
  cheer.value = true
  useSfx().play('finish')
  setTimeout(() => fx.confetti(), 250)
})
</script>

<template>
  <LessonPage
    :title="data!.title"
    back="/app"
    violet
  >
    <template #head>
      <div class="flex items-center gap-4 pt-1">
        <div class="min-w-0 flex-1">
          <p class="font-semibold text-white/85">
            {{ [data!.number ? t('g.map.lessonN', { n: data!.number }) : '', data!.unit].filter(Boolean).join(', ') }}
          </p>
          <p class="mt-1 text-2xl leading-tight font-extrabold text-balance sm:text-3xl">
            {{ data!.title }}
          </p>
          <p
            v-if="data!.summary"
            class="mt-2 text-white/85"
          >
            {{ data!.summary }}
          </p>
          <ul class="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm font-semibold">
            <li
              v-if="data!.minutes"
              class="flex items-center gap-1.5"
            >
              <UIcon
                name="i-lucide-clock-3"
                class="size-4.5"
              />{{ t('hub.minutes', { n: data!.minutes }) }}
            </li>
            <li
              v-if="data!.coins && !data!.done"
              class="flex items-center gap-1.5"
            >
              <img
                src="/img/game/coin.webp"
                alt=""
                class="size-5"
              >{{ t('hub.coins', { n: data!.coins }) }}
            </li>
            <li
              v-if="data!.dueAt"
              class="flex items-center gap-1.5"
              data-testid="due"
            >
              <UIcon
                name="i-lucide-calendar-clock"
                class="size-4.5"
              />{{ late ? t('hub.late') : t('hub.due', { at: whenText(data!.dueAt, locale) }) }}
            </li>
          </ul>
        </div>
        <ProgressRing
          :percent="data!.done ? 100 : data!.percent"
          :size="80"
          light
          class="self-start"
        />
      </div>
    </template>

    <MascotSays
      v-if="parts.length"
      :text="says"
      :pose="data!.done ? '/img/mascot-cheer.webp' : '/img/mascot.webp'"
      class="mb-6"
    />
    <ol data-testid="parts">
      <li
        v-for="(p, i) in parts"
        :key="p.key"
        class="relative flex gap-4 pb-5 last:pb-0"
      >
        <!-- The line down to the next part, green once this one is done. -->
        <span
          v-if="i < parts.length - 1"
          aria-hidden="true"
          class="absolute start-[27px] top-14 bottom-0 w-1.5 rounded-full"
          :class="p.done ? 'bg-correct' : 'bg-accented'"
        />
        <span
          class="z-1 mt-2 grid size-15 shrink-0 place-items-center rounded-full border-b-4 text-white"
          :class="p.done ? 'border-[#0a9a5b] bg-[#12a868]' : p.key === now ? 'border-[#5b21b6] bg-[#7c3aed]' : 'border-[#c9c3da] bg-accented text-muted dark:border-[#2b2740]'"
          aria-hidden="true"
        >
          <UIcon
            :name="p.done ? 'i-lucide-check' : p.icon"
            class="size-7"
          />
        </span>
        <NuxtLink
          :to="`/app/lesson/${id}/${p.key}`"
          class="tile flex min-h-19 min-w-0 flex-1 items-center gap-3 px-4 py-3 focus-visible:outline-2 focus-visible:outline-primary"
          :class="p.key === now ? 'tile-on' : ''"
          :data-testid="`part-${p.key}`"
        >
          <span class="min-w-0 flex-1">
            <span class="block text-lg leading-tight font-extrabold text-highlighted">{{ t(`hub.${p.key}`) }}</span>
            <span class="mt-0.5 block text-sm text-muted"><span class="inline-block first-letter:uppercase">{{ p.sub }}</span><span
              v-if="p.note"
              class="ms-2 font-bold text-success"
            >{{ p.note }}</span></span>
            <span
              v-if="p.key === 'exercises'"
              class="mt-2 block h-2.5 overflow-hidden rounded-full bg-accented"
            ><span
              class="block h-full rounded-full bg-correct"
              :style="{ width: `${p.share * 100}%` }"
            /></span>
          </span>
          <UIcon
            name="i-lucide-chevron-right"
            class="size-6 shrink-0 text-muted"
          />
        </NuxtLink>
      </li>
    </ol>
    <UEmpty
      v-if="!parts.length"
      icon="i-lucide-book-open"
      :title="t('hub.empty')"
      variant="naked"
      class="py-12"
    />

    <template
      v-if="data!.done"
      #foot
    >
      <UButton
        :label="data!.next ? (data!.next.kind === 'lesson' ? data!.next.title : t(`g.map.${data!.next.kind}`)) : t('hub.path')"
        :to="nextUrl"
        trailing-icon="i-lucide-arrow-right"
        size="xl"
        block
        data-testid="next-step"
      />
    </template>

    <BottomSheet
      v-model:open="cheer"
      :title="t('hub.done')"
      title-hidden
    >
      <div
        class="flex flex-col items-center gap-3 py-2 text-center"
        data-testid="lesson-done"
      >
        <img
          src="/img/game/mascot-trophy.webp"
          alt=""
          class="h-40 object-contain"
        >
        <p class="text-2xl font-extrabold text-highlighted">
          {{ won?.course ? t('hub.courseDone') : t('hub.done') }}
        </p>
        <p
          v-if="won?.coins"
          class="flex items-center gap-2 text-lg font-bold text-highlighted"
        >
          <img
            src="/img/game/coin.webp"
            alt=""
            class="size-7"
          >{{ t('hub.doneCoins', { n: won.coins }) }}
        </p>
        <p
          v-if="won?.chest"
          class="font-bold text-primary"
        >
          {{ t('g.play.chest') }}
        </p>
      </div>
      <UButton
        :label="won?.chest || !data!.next ? t('hub.path') : t('hub.next')"
        :to="won?.chest ? '/app' : nextUrl"
        size="xl"
        block
        data-testid="lesson-done-next"
      />
    </BottomSheet>
  </LessonPage>
</template>
