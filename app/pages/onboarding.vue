<script setup lang="ts">
/**
 * After the first sign-in, the app's questions: who will play, a nickname, animal and grade, the
 * first course, and how much a day. Those preparing for a school's exam are also asked where they
 * study. Ends on the path with the first level open.
 */
import { SUBJECT_EMOJI } from '#shared/look'

definePageMeta({ layout: 'auth', middleware: 'auth' })
const { t, locale } = useI18n()
const route = useRoute()
const { user, fetch: refreshSession } = useUserSession()
const showError = useApiError()
useSeoMeta({ title: () => t('onb.title'), robots: 'noindex' })
const after = computed(() => (typeof route.query.next === 'string' && route.query.next.startsWith('/') && !route.query.next.startsWith('//') ? route.query.next : '/app'))
if (user.value?.onboarded !== false) await navigateTo(after.value, { replace: true })

const { data: path } = await useFetch<PathView>('/api/path', { key: 'path', query: { lang: locale } })
/** Exam preparation is one choice here; the path switches between its courses. */
const courses = computed(() => {
  const all = path.value?.courses ?? []
  return [...all.filter(c => c.subject !== 'exam'), ...all.filter(c => c.subject === 'exam').slice(0, 1)]
})

const who = ref<'me' | 'child' | null>(null)
const profile = ref({ name: '', avatar: '🦊', grade: 1 })
const courseId = ref<number | null>(null)
const course = computed(() => courses.value.find(c => c.id === courseId.value))
const exam = ref<PrepExam>('pm')
const place = ref({ region: null as string | null, district: null as string | null, school: '' })
const examDate = ref('')
const goal = ref<number>(20)

const steps = computed(() => (['who', 'about', 'what', ...(course.value?.subject === 'exam' ? ['place' as const] : []), 'goal'] as const))
const at = ref(0)
const step = computed(() => steps.value[at.value]!)
const last = computed(() => at.value === steps.value.length - 1)
const ART = { who: '/img/game/mascot-wave.webp', about: '/img/mascot.webp', what: '/img/mascot-think.webp', place: '/img/prep/mascot-flag.webp', goal: '/img/mascot-cheer.webp' }

const today = new Date().toISOString().slice(0, 10)
const touched = ref(false)
const errors = computed((): Partial<Record<'nick' | 'region' | 'district' | 'school' | 'date', string>> => {
  if (step.value === 'about') return profile.value.name.trim().length < 2 ? { nick: t('g.start.nickNeeded') } : {}
  if (step.value !== 'place') return {}
  return {
    ...(!place.value.region ? { region: t('onb.regionNeeded') } : !place.value.district ? { district: t('onb.districtNeeded') } : {}),
    ...(!place.value.school.trim() ? { school: t('onb.schoolNeeded') } : {}),
    ...(examDate.value && examDate.value < today ? { date: t('onb.datePast') } : {})
  }
})
const ready = computed(() => (step.value === 'who' ? !!who.value : step.value === 'what' ? !!course.value : true))
const loading = ref(false)
const heading = ref<HTMLElement | null>(null)

async function go(by: number) {
  touched.value = false
  at.value += by
  await nextTick()
  window.scrollTo({ top: 0 })
  heading.value?.focus()
}
async function next() {
  if (!ready.value) return
  touched.value = true
  if (Object.keys(errors.value).length) return
  if (!last.value) return go(1)
  loading.value = true
  const isExam = course.value!.subject === 'exam'
  try {
    await $fetch('/api/me/start', {
      method: 'POST',
      body: {
        who: who.value,
        locale: locale.value,
        profile: { ...profile.value, name: profile.value.name.trim(), courseId: courseId.value, dailyGoal: goal.value, ...(isExam ? { exam: exam.value } : {}) },
        ...(isExam ? { place: place.value, examDate: examDate.value || null } : {})
      }
    })
    await refreshSession()
    clearNuxtData()
    await navigateTo(after.value)
  } catch (e) {
    showError(e)
  } finally {
    loading.value = false
  }
}
const card = 'tile flex w-full items-center gap-4 px-4 py-3 text-start focus-visible:outline-2 focus-visible:outline-primary'
</script>

<template>
  <div class="game w-full max-w-xl">
    <div class="mb-6 flex h-12 items-center gap-3">
      <UButton
        v-if="at"
        icon="i-lucide-arrow-left"
        variant="ghost"
        size="xl"
        class="-ms-3 size-12 justify-center rounded-full"
        :aria-label="t('onb.back')"
        @click="go(-1)"
      />
      <div
        class="h-3 flex-1 overflow-hidden rounded-full bg-accented"
        role="progressbar"
        aria-valuemin="1"
        :aria-valuemax="steps.length"
        :aria-valuenow="at + 1"
        :aria-label="t('onb.title')"
        data-testid="onb-progress"
      >
        <div
          class="h-full rounded-full bg-primary transition-[width] duration-300"
          :style="{ width: `${((at + 1) / steps.length) * 100}%` }"
        />
      </div>
    </div>

    <div class="mb-7 flex items-center gap-4">
      <img
        :src="ART[step]"
        alt=""
        class="size-21 object-contain"
      >
      <div class="min-w-0">
        <h1
          ref="heading"
          tabindex="-1"
          class="text-2xl font-extrabold leading-tight text-highlighted outline-none sm:text-3xl"
        >
          {{ step === 'place' ? t('onb.placeTitle') : t(`g.start.${step}`) }}
        </h1>
        <p class="mt-1 text-muted">
          {{ step === 'place' ? t('onb.placeSub') : t(`g.start.${step}Sub`) }}
        </p>
      </div>
    </div>

    <div
      v-if="step === 'who'"
      class="space-y-3"
      role="radiogroup"
      :aria-label="t('g.start.who')"
    >
      <button
        v-for="w in (['child', 'me'] as const)"
        :key="w"
        type="button"
        role="radio"
        :aria-checked="who === w"
        :class="[card, who === w ? 'tile-on' : '']"
        :data-testid="`who-${w}`"
        @click="who = w"
      >
        <span class="text-4xl leading-tight">{{ w === 'child' ? '🧒' : '🙋' }}</span>
        <span>
          <span class="block text-lg font-extrabold text-highlighted">{{ t(w === 'child' ? 'g.start.child' : 'g.start.mine') }}</span>
          <span class="block text-muted">{{ t(w === 'child' ? 'g.start.childSub' : 'g.start.mineSub') }}</span>
        </span>
      </button>
    </div>

    <ProfileForm
      v-else-if="step === 'about'"
      v-model="profile"
      @enter="next"
    />

    <div
      v-else-if="step === 'what'"
      class="space-y-3"
    >
      <div
        class="space-y-3"
        role="radiogroup"
        :aria-label="t('g.start.what')"
      >
        <button
          v-for="c in courses"
          :key="c.id"
          type="button"
          role="radio"
          :aria-checked="courseId === c.id"
          :class="[card, courseId === c.id ? 'tile-on' : '']"
          :data-testid="`pick-${c.subject}`"
          @click="courseId = c.id"
        >
          <span class="text-3xl leading-tight">{{ SUBJECT_EMOJI[c.subject] }}</span>
          <span class="text-lg font-extrabold text-highlighted">{{ c.subject === 'exam' ? t('g.map.schools') : c.title }}</span>
        </button>
      </div>
      <div
        v-if="course?.subject === 'exam'"
        class="space-y-2 pt-2"
        role="radiogroup"
        :aria-label="t('g.start.school')"
      >
        <p class="font-bold text-highlighted">
          {{ t('g.start.school') }}
        </p>
        <button
          v-for="e in EXAMS"
          :key="e.key"
          type="button"
          role="radio"
          :aria-checked="exam === e.key"
          :class="[card, 'py-2!', exam === e.key ? 'tile-on' : '']"
          :data-testid="`exam-${e.key}`"
          @click="exam = e.key as PrepExam"
        >
          <img
            :src="e.image"
            alt=""
            class="size-11 object-contain"
          >
          <span class="font-bold text-highlighted">{{ t(`exams.${e.key}.name`) }}</span>
        </button>
      </div>
    </div>

    <div
      v-else-if="step === 'place'"
      class="space-y-5"
    >
      <PlaceFields
        v-model="place"
        required
        :errors="touched ? errors : undefined"
      />
      <UFormField
        :label="t('onb.date')"
        :hint="t('onb.optional')"
        :error="touched ? errors.date : undefined"
      >
        <UInput
          v-model="examDate"
          type="date"
          :min="today"
          size="lg"
          class="w-full"
        />
      </UFormField>
    </div>

    <div
      v-else
      class="space-y-3"
      role="radiogroup"
      :aria-label="t('g.start.goal')"
    >
      <button
        v-for="(g, i) in DAILY_GOALS"
        :key="g"
        type="button"
        role="radio"
        :aria-checked="goal === g"
        :class="[card, 'min-h-16 justify-between px-5!', goal === g ? 'tile-on' : '']"
        :data-testid="`goal-${g}`"
        @click="goal = g"
      >
        <span class="text-lg font-extrabold text-highlighted">{{ t(`g.start.goals[${i}]`) }}</span>
        <span class="text-muted tabular">{{ g }} XP</span>
      </button>
    </div>

    <p
      v-if="touched && errors.nick"
      class="mt-5 rounded-xl bg-error/10 p-3 text-error"
      role="alert"
    >
      {{ errors.nick }}
    </p>
    <UButton
      :label="last ? t('g.start.go') : t('onb.next')"
      size="xl"
      block
      class="mt-8"
      :disabled="!ready"
      :loading="loading"
      data-testid="next"
      @click="next"
    />
  </div>
</template>
