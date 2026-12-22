<script setup lang="ts">
/** The exercises of a lesson as cards, each with where the learner stands in it. */
definePageMeta({ layout: false, middleware: 'auth' })
const { t, locale } = useI18n()
const id = Number(useRoute().params.id)
const { data, error } = await useFetch<LessonHub>(`/api/lessons/${id}/hub`, { query: { lang: locale } })
if (error.value) throw createError({ statusCode: error.value.statusCode ?? 404, statusMessage: 'Not found', fatal: true })
useSeoMeta({ title: () => t('hub.exercises'), robots: 'noindex' })
useHead({ bodyAttrs: { class: 'game' } })
const list = computed(() => data.value!.exercises)
const done = computed(() => list.value.filter(x => x.state === 'passed').length)
const mood = computed(() => (done.value === list.value.length ? 'all' : done.value ? 'some' : 'none'))
</script>

<template>
  <LessonPage
    :title="t('hub.exercises')"
    :back="`/app/lesson/${id}`"
  >
    <MascotSays
      :text="t(`task.say.${mood}`, { done, left: list.length - done })"
      :pose="mood === 'all' ? '/img/mascot-cheer.webp' : '/img/prep/mascot-pencil.webp'"
      class="mb-6"
    />
    <ul class="space-y-3.5">
      <li
        v-for="x in list"
        :key="x.id"
      >
        <NuxtLink
          :to="`/app/exercise/${x.id}`"
          class="tile flex items-center gap-4 px-4 py-3.5 focus-visible:outline-2 focus-visible:outline-primary"
          :data-testid="`exercise-${x.id}`"
        >
          <span
            class="grid size-14 shrink-0 place-items-center rounded-2xl"
            :class="x.state === 'passed' ? 'bg-jade-soft text-success' : 'bg-violet-soft text-primary'"
          >
            <UIcon
              :name="x.state === 'passed' ? 'i-lucide-check' : FORM_ICONS[x.form]"
              class="size-7"
            />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-lg leading-tight font-extrabold text-highlighted">{{ x.title }}</span>
            <span
              v-if="x.form !== 'game'"
              class="mt-0.5 block text-sm text-muted"
            >{{ [t('les.nQuestions', { n: x.questions }), ...(x.minutes ? [t('hub.minutes', { n: x.minutes })] : [])].join(', ') }}</span>
            <span
              v-if="x.state !== 'new'"
              class="mt-0.5 block text-sm font-bold"
              :class="STATE_TONE[x.state]"
            >{{ standing(x, t) }}</span>
          </span>
          <span
            v-if="x.stars"
            class="flex shrink-0"
            role="img"
            :aria-label="`${x.stars}/3`"
          ><PathStar
            v-for="k in 3"
            :key="k"
            :size="18"
            :on="k <= x.stars"
          /></span>
          <UIcon
            v-else
            name="i-lucide-chevron-right"
            class="size-6 shrink-0 text-muted"
          />
        </NuxtLink>
      </li>
    </ul>
  </LessonPage>
</template>
