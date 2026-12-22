<script setup lang="ts">
/** An exercise before it starts: what it asks, its rules, the earlier tries, and the button that starts or goes on with one. */
import { whenText } from '#shared/utils/when'

definePageMeta({ layout: false, middleware: 'auth' })
const { t, locale } = useI18n()
const id = Number(useRoute().params.id)
const { data, error } = await useFetch<ExerciseView>(`/api/exercises/${id}`, { query: { lang: locale } })
if (error.value) throw createError({ statusCode: error.value.statusCode ?? 404, statusMessage: 'Not found', fatal: true })
useSeoMeta({ title: () => data.value?.title ?? '', robots: 'noindex' })
useHead({ bodyAttrs: { class: 'game' } })
const x = computed(() => data.value!)
const { start, busy } = useStart()
const go = () => (x.value.form === 'game' ? navigateTo(`/app/play/exercise?id=${id}`) : start({ mode: 'exercise', exerciseId: id }))
const spent = computed(() => !x.value.openTry && x.value.tries !== null && x.value.used >= x.value.tries)
const POSES: Record<ExerciseState, string> = { new: '/img/prep/mascot-pencil.webp', going: '/img/mascot.webp', waiting: '/img/mascot-think.webp', passed: '/img/mascot-cheer.webp', again: '/img/prep/mascot-flag.webp', spent: '/img/mascot-think.webp' }
const pose = computed(() => (x.value.state === 'new' && x.value.form === 'reading' ? '/img/prep/mascot-read.webp' : POSES[x.value.state]))
const label = computed(() => t(x.value.openTry ? 'task.resume' : x.value.used ? 'task.retry' : 'task.start'))
</script>

<template>
  <LessonPage
    :title="x.lesson.title"
    :back="`/app/lesson/${x.lesson.id}/exercises`"
  >
    <div class="space-y-6">
      <div class="flex flex-col items-center gap-3 text-center">
        <img
          :src="pose"
          alt=""
          class="h-36 object-contain"
        >
        <h2 class="text-2xl leading-tight font-extrabold text-balance text-highlighted sm:text-3xl">
          {{ x.title }}
        </h2>
        <p
          class="font-bold"
          :class="STATE_TONE[x.state]"
          data-testid="exercise-state"
        >
          {{ t(`task.say.${x.state}`) }}
        </p>
        <p
          v-if="x.instructions"
          class="max-w-prose whitespace-pre-line text-toned"
        >
          {{ x.instructions }}
        </p>
      </div>
      <ExerciseFacts :exercise="x" />
      <ul
        v-if="x.form !== 'game'"
        class="space-y-1.5 text-sm text-muted"
      >
        <li>{{ t(`task.rule.${x.answers}`) }}</li>
        <li v-if="x.written">
          {{ t('task.written') }}
        </li>
        <li v-if="x.dueAt">
          {{ new Date(x.dueAt).getTime() < Date.now() ? t('hub.late') : t('hub.due', { at: whenText(x.dueAt, locale) }) }}
        </li>
      </ul>

      <section
        v-if="x.history.length"
        class="space-y-3"
        data-testid="history"
      >
        <h3 class="text-lg font-extrabold text-highlighted">
          {{ t('task.history') }}
        </h3>
        <ul class="divide-y-2 divide-accented overflow-hidden rounded-2xl border-2 border-accented">
          <li
            v-for="a in x.history"
            :key="a.id"
          >
            <NuxtLink
              :to="`/app/results/${a.id}`"
              class="block px-4 py-3 hover:bg-elevated/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
            >
              <span class="flex items-center gap-3">
                <span
                  class="w-14 text-lg font-extrabold tabular"
                  :class="a.waiting ? 'text-primary' : a.percent >= x.pass ? 'text-success' : 'text-orange-700 dark:text-orange-300'"
                >
                  <UIcon
                    v-if="a.waiting"
                    name="i-lucide-hourglass"
                    class="size-5"
                    :aria-label="t('task.checking')"
                  /><template v-else>{{ a.percent }}%</template>
                </span>
                <span class="flex-1 text-sm text-muted">{{ whenText(a.at, locale) }}<span
                  v-if="a.late"
                  class="ms-2 font-bold text-orange-700 dark:text-orange-300"
                >{{ t('task.late') }}</span></span>
                <span class="text-sm font-bold text-primary">{{ t('task.view') }}</span>
              </span>
              <span
                v-if="a.feedback"
                class="mt-1 block text-sm text-toned"
              >{{ a.feedback }}</span>
            </NuxtLink>
          </li>
        </ul>
      </section>
    </div>
    <template #foot>
      <div class="flex gap-3">
        <UButton
          v-if="x.next && (x.state === 'passed' || x.state === 'waiting' || spent)"
          :label="t('task.next')"
          :to="`/app/exercise/${x.next}`"
          size="xl"
          block
          class="flex-1"
          data-testid="exercise-next"
        />
        <UButton
          v-else-if="spent"
          :label="t('les.backToLesson')"
          :to="`/app/lesson/${x.lesson.id}`"
          size="xl"
          block
        />
        <UButton
          v-if="!spent"
          :label="label"
          size="xl"
          block
          class="flex-1"
          :color="x.next && x.state === 'passed' ? 'neutral' : 'primary'"
          :variant="x.next && x.state === 'passed' ? 'outline' : 'solid'"
          :loading="!!busy"
          data-testid="exercise-start"
          @click="go"
        />
      </div>
    </template>
  </LessonPage>
</template>
