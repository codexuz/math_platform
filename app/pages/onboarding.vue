<script setup lang="ts">
/**
 * After the first sign-in, one question a page: a nickname and an animal, gender, date of birth, region,
 * district, school and grade, the first course, and how much a day. Ends on the path with the first step open.
 */
definePageMeta({ layout: 'auth', middleware: 'auth' })
const { t, locale } = useI18n()
const route = useRoute()
const { user, fetch: refreshSession } = useUserSession()
const showError = useApiError()
useSeoMeta({ title: () => t('onb.title'), robots: 'noindex' })
const after = computed(() => nextPage(route.query.next))
if (user.value?.onboarded !== false) await navigateTo(after.value, { replace: true })

const { data: path } = await useFetch<PathView>('/api/path', { key: 'path', query: { lang: locale } })
const courses = computed(() => path.value?.courses ?? [])

const profile = ref({ name: '', avatar: '🦊' })
const me = ref<About>({ ...NO_ANSWERS })
const courseId = ref<number | null>(null)
const course = computed(() => courses.value.find(c => c.id === courseId.value))
const goal = ref<number>(20)

const steps = computed(() => (['about', ...ABOUT_STEPS, ...(courses.value.length ? ['what' as const] : []), 'goal'] as const))
const at = ref(0)
// On the way out the courses are cleared, which leaves one step fewer.
const step = computed(() => steps.value[at.value] ?? 'goal')
const last = computed(() => at.value === steps.value.length - 1)
const ART: Partial<Record<typeof step.value, string>> = { about: '/img/game/mascot-wave.webp', school: '/img/prep/mascot-read.webp', grade: '/img/prep/mascot-read.webp', goal: '/img/mascot-cheer.webp' }
const isAbout = (s: string): s is AboutStep => ABOUT_STEPS.includes(s as AboutStep)
/** What stands under the question. */
const hint = computed(() => {
  switch (step.value) {
    case 'gender': case 'region': case 'district': return t('g.start.private')
    default: return t(`g.start.${step.value}Sub`)
  }
})

const touched = ref(false)
const errors = computed((): { nick?: string } => (step.value === 'about' && profile.value.name.trim().length < 2 ? { nick: t('g.start.nickNeeded') } : {}))
const ready = computed(() => (isAbout(step.value) ? isAnswered(step.value, me.value) : step.value !== 'what' || !!course.value))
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
  try {
    await $fetch('/api/me/start', {
      method: 'POST',
      body: {
        locale: locale.value,
        profile: { ...me.value, ...profile.value, name: profile.value.name.trim(), courseId: courseId.value ?? undefined, dailyGoal: goal.value }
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
  <div class="game flex w-full max-w-xl flex-col max-sm:min-h-[calc(100dvh-8rem)]">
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
      <span
        class="text-sm font-semibold text-muted tabular"
        aria-hidden="true"
      >{{ at + 1 }}/{{ steps.length }}</span>
    </div>

    <div class="mb-7 flex items-center gap-4">
      <img
        :src="ART[step] ?? '/img/mascot-think.webp'"
        alt=""
        class="size-21 object-contain"
      >
      <div class="min-w-0">
        <h1
          ref="heading"
          tabindex="-1"
          class="text-2xl font-extrabold leading-tight text-highlighted outline-none sm:text-3xl"
        >
          {{ t(`g.start.${step}`) }}
        </h1>
        <p class="mt-1 text-muted">
          {{ hint }}
        </p>
      </div>
    </div>

    <ProfileForm
      v-if="step === 'about'"
      v-model="profile"
      @enter="next"
    />

    <AboutQuestion
      v-else-if="isAbout(step)"
      :key="step"
      v-model="me"
      :step="step"
      :label="t(`g.start.${step}`)"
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
          <span class="text-3xl leading-tight">{{ c.emoji }}</span>
          <span class="text-lg font-extrabold text-highlighted">{{ c.title }}</span>
        </button>
      </div>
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
    <!-- Stays in reach under a long list. -->
    <div class="sticky bottom-0 z-10 -mx-1 mt-auto bg-default/95 px-1 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
      <UButton
        :label="last ? t('g.start.go') : t('onb.next')"
        size="xl"
        block
        :disabled="!ready"
        :loading="loading"
        data-testid="next"
        @click="next"
      />
    </div>
  </div>
</template>
