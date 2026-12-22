<script setup lang="ts">
const { t, locale } = useI18n()
const site = useRuntimeConfig().public
useSeoMeta({
  title: () => `${site.siteName} — ${t('seo.title')}`,
  description: () => t('seo.description'),
  ogTitle: () => `${site.siteName} — ${t('seo.title')}`,
  ogDescription: () => t('seo.description'),
  ogImage: `${site.siteUrl}/img/hero.webp`
})

const examTones = ['tone-violet', 'tone-orange', 'tone-grape']
const exams = computed(() => EXAMS.map((e, i) => ({
  key: e.key,
  tone: examTones[i % examTones.length],
  image: e.image,
  short: e.short,
  title: t(`exams.${e.key}.name`),
  description: t(`exams.${e.key}.desc`),
  grades: t('exams.grades', { from: e.grades[0], to: e.grades[1] })
})))
/** The four courses, each with a card from its own games: a sum, or the same dog in three languages. */
const courses = computed(() => [
  { key: 'maths', tone: 'tone-violet', emoji: '', card: '12 + 18', sub: '= 30' },
  { key: 'en', tone: 'tone-sky', emoji: '🐶', card: 'dog', sub: '' },
  { key: 'de', tone: 'tone-sun', emoji: '🐶', card: 'der Hund', sub: '' },
  { key: 'zh', tone: 'tone-rose', emoji: '🐶', card: '狗', sub: 'gǒu' }
].map(c => ({ ...c, title: t(`courses.${c.key}`), description: t(`courses.${c.key}D`) })))
/** Pictures taken from real rounds; only the sorting baskets have words, so they come per language. */
const games = computed(() => ['build', 'catch', 'pairs', 'place', 'balance', 'sort'].map(g => ({
  key: g,
  image: `/img/landing/game-${g === 'sort' ? `sort-${locale.value}` : g}.webp`,
  title: t(`landGames.${g}`),
  description: t(`landGames.${g}D`)
})))
const steps = computed(() => [
  { icon: 'i-lucide-map', tone: 'tone-violet', title: t('how.s1'), description: t('how.s1d') },
  { icon: 'i-lucide-star', tone: 'tone-grass', title: t('how.s2'), description: t('how.s2d') },
  { icon: 'i-lucide-repeat', tone: 'tone-sun', title: t('how.s3'), description: t('how.s3d') },
  { icon: 'i-lucide-clipboard-check', tone: 'tone-red', title: t('how.s4'), description: t('how.s4d') }
])
const features = computed(() => [
  { tone: 'tone-violet', icon: 'i-lucide-map', title: t('feat.games'), description: t('feat.gamesD') },
  { tone: 'tone-sky', icon: 'i-lucide-volume-2', title: t('feat.langs'), description: t('feat.langsD') },
  { tone: 'tone-grass', icon: 'i-lucide-repeat', title: t('feat.review'), description: t('feat.reviewD') },
  { tone: 'tone-orange', icon: 'i-lucide-flame', title: t('feat.streak'), description: t('feat.streakD') },
  { tone: 'tone-teal', icon: 'i-lucide-clipboard-check', title: t('feat.tests'), description: t('feat.testsD') },
  { tone: 'tone-grape', icon: 'i-lucide-list-ordered', title: t('feat.solutions'), description: t('feat.solutionsD') },
  EXAM_PREP
    ? { tone: 'tone-rose', icon: 'i-lucide-rotate-ccw', title: t('feat.mistakes'), description: t('feat.mistakesD') }
    : { tone: 'tone-rose', icon: 'i-lucide-users-round', title: t('feat.family'), description: t('feat.familyD') },
  { tone: 'tone-pink', icon: 'i-lucide-sparkles', title: t('feat.tutor'), description: t('feat.tutorD') }
])
const teens = computed(() => [
  { icon: 'i-lucide-timer', title: t('aud.teen1') },
  { icon: 'i-lucide-target', title: t('aud.teen2') },
  { icon: 'i-lucide-list-ordered', title: t('aud.teen3') }
])
const parents = computed(() => [
  { icon: 'i-lucide-users-round', title: t('par.b1') },
  { icon: 'i-lucide-shield-check', title: t('par.b2') },
  { icon: 'i-lucide-lock', title: t('par.b3') }
])
const faq = computed(() => [1, 2, 3, 4, 5, 6].map(n => ({ label: t(`faq.q${n}`), content: t(`faq.a${n}`) })))

/** The lavender surface of the facts and teachers panels. */
const lavender = 'rounded-3xl bg-primary-50 ring-1 ring-primary-100 dark:bg-primary-950/40 dark:ring-primary-900/60'
/** Tighter than Nuxt UI's default section rhythm, so the page reads as one story. */
const section = { container: 'py-14 sm:py-16 lg:py-20' }
const figure = 'text-5xl font-semibold tracking-tight text-primary-700 tabular dark:text-primary-300'
</script>

<template>
  <div>
    <!-- Hero: a violet panel, the app itself in a browser frame overlapping its bottom edge. -->
    <section class="px-2 pt-2 sm:px-4">
      <div class="bg-hero relative overflow-hidden rounded-3xl px-5 pb-36 pt-14 text-center sm:pb-56 sm:pt-20 lg:pb-72">
        <div
          aria-hidden="true"
          class="brand-dots pointer-events-none absolute inset-0"
        />
        <div class="relative mx-auto max-w-4xl">
          <UBadge
            :label="t('hero.badge')"
            size="lg"
            icon="i-lucide-gamepad-2"
            class="max-w-full rounded-full bg-white/15 px-3 text-white ring-1 ring-white/25"
            :ui="{ label: 'truncate' }"
          />
          <h1 class="mx-auto mt-6 text-4xl font-semibold text-balance text-white sm:text-6xl">
            {{ t('hero.title') }}
          </h1>
          <p class="mx-auto mt-5 max-w-2xl text-lg text-pretty text-white/90">
            {{ t('hero.subtitle') }}
          </p>
          <div class="mt-8 flex flex-wrap justify-center gap-3">
            <UButton
              :label="t('hero.cta')"
              to="/welcome"
              size="xl"
              color="neutral"
              variant="outline"
              trailing-icon="i-lucide-arrow-right"
              class="text-primary-700 ring-0 shadow-[0_10px_24px_-10px_rgb(30_10_80/0.6)] hover:bg-white/90 dark:bg-white dark:text-primary-700"
              data-testid="hero-cta"
            />
            <UButton
              :label="t('hero.secondary')"
              to="/login"
              size="xl"
              color="neutral"
              variant="ghost"
              class="text-white ring-1 ring-white/40 hover:bg-white/10"
            />
          </div>
          <p class="mt-4 text-sm text-white/85">
            {{ t('hero.note') }}
          </p>
        </div>
      </div>

      <div class="relative mx-auto -mt-28 max-w-5xl px-3 sm:-mt-44 sm:px-8 lg:-mt-60">
        <div class="rounded-2xl bg-default p-1.5 shadow-[0_30px_60px_-20px_rgb(40_20_110/0.45)] ring-1 ring-default sm:rounded-3xl sm:p-2">
          <div
            aria-hidden="true"
            class="flex gap-1.5 px-2 pb-2 pt-1"
          >
            <span class="size-2.5 rounded-full bg-rose-400" />
            <span class="size-2.5 rounded-full bg-amber-400" />
            <span class="size-2.5 rounded-full bg-jade-400" />
          </div>
          <img
            src="/img/app-home.webp"
            :alt="t('hero.imgAlt')"
            width="1680"
            height="1050"
            fetchpriority="high"
            class="w-full rounded-xl ring-1 ring-default sm:rounded-2xl"
          >
        </div>
        <UBadge
          :label="t('hero.chipRight')"
          icon="i-lucide-check"
          color="success"
          size="xl"
          class="absolute -left-1 top-3/5 hidden shadow-lg sm:inline-flex"
        />
        <UBadge
          :label="t('hero.chipXp')"
          icon="i-lucide-zap"
          color="secondary"
          size="xl"
          class="absolute -right-1 top-1/2 hidden shadow-lg sm:inline-flex"
        />
        <UBadge
          :label="t('hero.chipStreak')"
          icon="i-lucide-flame"
          color="warning"
          size="xl"
          class="absolute -bottom-3 left-1/4 hidden shadow-lg sm:inline-flex"
        />
      </div>
    </section>

    <UContainer class="py-16 sm:py-24">
      <p class="mx-auto max-w-4xl text-center text-2xl font-semibold text-balance text-highlighted sm:text-4xl sm:leading-tight">
        {{ t('mission') }}
      </p>
    </UContainer>

    <UPageSection
      id="courses"
      :headline="t('courses.headline')"
      :title="t('courses.title')"
      :description="t('courses.subtitle')"
      :ui="{ container: 'pt-0 pb-14 sm:pt-0 sm:pb-16 lg:pt-0 lg:pb-20' }"
    >
      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <NuxtLink
          v-for="c in courses"
          :key="c.key"
          to="/welcome"
          :class="[c.tone, 'group flex flex-col rounded-3xl bg-default p-2 ring-1 ring-default transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgb(40_20_110/0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary']"
          :data-testid="`course-${c.key}`"
        >
          <div class="grid h-44 place-items-center rounded-2xl bg-(--tone-soft)">
            <span class="tile flex h-28 min-w-32 flex-col items-center justify-center gap-1 px-5 text-highlighted transition-transform duration-200 group-hover:-translate-y-1">
              <span
                v-if="c.emoji"
                class="text-4xl leading-none"
                aria-hidden="true"
              >{{ c.emoji }}</span>
              <span class="flex items-baseline gap-1.5">
                <span
                  :lang="c.key === 'maths' ? undefined : c.key"
                  class="text-2xl font-bold"
                >{{ c.card }}</span>
                <span
                  v-if="c.sub && c.emoji"
                  class="text-toned"
                >{{ c.sub }}</span>
              </span>
              <span
                v-if="c.sub && !c.emoji"
                class="text-2xl font-bold text-primary"
              >{{ c.sub }}</span>
            </span>
          </div>
          <div class="flex flex-1 flex-col gap-2 p-4">
            <h3 class="flex items-center gap-2 text-xl font-semibold text-highlighted">
              <FlagIcon
                v-if="c.key !== 'maths'"
                :code="c.key"
                size="lg"
              />
              {{ c.title }}
            </h3>
            <p class="text-toned">
              {{ c.description }}
            </p>
          </div>
        </NuxtLink>
      </div>
    </UPageSection>

    <UPageSection
      id="games"
      :ui="section"
      :headline="t('landGames.headline')"
      :title="t('landGames.title')"
      :description="t('landGames.subtitle')"
    >
      <ul class="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
        <li
          v-for="g in games"
          :key="g.key"
          class="flex flex-col overflow-hidden rounded-3xl bg-default ring-1 ring-default"
        >
          <img
            :src="g.image"
            alt=""
            width="640"
            height="640"
            loading="lazy"
            class="aspect-square w-full border-b border-default bg-white object-cover p-3 sm:p-5"
          >
          <div class="space-y-1 p-4 sm:p-5">
            <h3 class="text-lg font-semibold text-highlighted">
              {{ g.title }}
            </h3>
            <p class="text-sm text-toned sm:text-base">
              {{ g.description }}
            </p>
          </div>
        </li>
      </ul>
    </UPageSection>

    <UPageSection
      v-if="EXAM_PREP"
      id="exams"
      :headline="t('exams.headline')"
      :title="t('exams.title')"
      :description="t('exams.subtitle')"
      :ui="section"
    >
      <div class="grid gap-5 md:grid-cols-3">
        <NuxtLink
          v-for="e in exams"
          :key="e.key"
          to="/welcome"
          :class="[e.tone, 'group flex flex-col rounded-3xl bg-default p-2 ring-1 ring-default transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgb(40_20_110/0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary']"
          :data-testid="`exam-${e.key}`"
        >
          <div class="relative aspect-[16/10] rounded-2xl bg-(--tone-soft)">
            <img
              :src="e.image"
              alt=""
              width="512"
              height="391"
              loading="lazy"
              class="absolute inset-0 m-auto size-3/4 object-contain transition-transform duration-200 group-hover:scale-105"
            >
          </div>
          <div class="flex flex-1 flex-col gap-2 p-4">
            <h3 class="text-xl font-semibold text-highlighted">
              {{ e.title }}
            </h3>
            <p class="text-toned">
              {{ e.description }}
            </p>
            <div class="mt-auto flex flex-wrap items-center gap-2 pt-3">
              <span class="rounded-full bg-elevated px-3 py-1 text-sm font-medium text-highlighted">{{ e.grades }}</span>
              <span class="inline-flex items-center gap-1 rounded-full bg-success-50 px-3 py-1 text-sm font-medium text-success-700 dark:bg-success-950/50 dark:text-success-300">
                <UIcon
                  name="i-lucide-check"
                  class="size-4"
                />
                {{ t('exams.ready') }}
              </span>
              <span class="tone-chip ms-auto size-9 transition-transform duration-200 group-hover:translate-x-1">
                <UIcon
                  name="i-lucide-arrow-right"
                  class="size-5"
                />
              </span>
            </div>
          </div>
        </NuxtLink>
      </div>
    </UPageSection>

    <UPageSection
      :ui="section"
      :headline="t('facts.headline')"
      :title="t('facts.title')"
    >
      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div
          v-if="!EXAM_PREP"
          :class="[lavender, 'flex flex-col gap-3 p-6']"
        >
          <span :class="figure">{{ games.length }}</span>
          <h3 class="text-lg font-semibold text-highlighted">
            {{ t('facts.games') }}
          </h3>
          <p class="text-toned">
            {{ t('facts.gamesD') }}
          </p>
        </div>
        <div
          v-else
          :class="[lavender, 'flex flex-col gap-3 p-6']"
        >
          <span :class="figure">3</span>
          <h3 class="text-lg font-semibold text-highlighted">
            {{ t('facts.schools') }}
          </h3>
          <p class="text-toned">
            {{ t('facts.schoolsD') }}
          </p>
          <div class="mt-auto flex gap-2 pt-2">
            <span
              v-for="e in exams"
              :key="e.key"
              :class="[e.tone, 'tint-ink rounded-lg bg-default px-2.5 py-1 text-sm font-semibold ring-1 ring-(--tone-ring)']"
            >{{ e.short }}</span>
          </div>
        </div>
        <div :class="[lavender, 'flex flex-col gap-3 p-6']">
          <span :class="figure">1–{{ MAX_GRADE }}</span>
          <h3 class="text-lg font-semibold text-highlighted">
            {{ t('facts.grades') }}
          </h3>
          <p class="text-toned">
            {{ t('facts.gradesD') }}
          </p>
        </div>
        <div class="bg-hero relative flex flex-col overflow-hidden rounded-3xl p-6 text-white sm:col-span-2 lg:col-span-1 lg:row-span-2">
          <div
            aria-hidden="true"
            class="brand-dots pointer-events-none absolute inset-0"
          />
          <h3 class="relative text-2xl font-semibold">
            {{ t('facts.bota') }}
          </h3>
          <p class="relative mt-2 text-white/90">
            {{ t('facts.botaD') }}
          </p>
          <img
            src="/img/prep/mascot-flag.webp"
            alt=""
            width="471"
            height="512"
            loading="lazy"
            class="relative mx-auto my-6 w-44 drop-shadow-[0_20px_24px_rgb(20_5_60/0.4)] lg:my-auto lg:w-56"
          >
          <UButton
            :label="t('facts.botaCta')"
            to="/welcome"
            size="lg"
            color="neutral"
            variant="outline"
            trailing-icon="i-lucide-arrow-right"
            class="relative justify-center self-stretch text-primary-700 ring-0 hover:bg-white/90 dark:bg-white dark:text-primary-700"
          />
        </div>
        <div :class="[lavender, 'flex flex-col gap-3 p-6']">
          <span :class="figure">4</span>
          <h3 class="text-lg font-semibold text-highlighted">
            {{ t('facts.subjects') }}
          </h3>
          <p class="text-toned">
            {{ t('facts.subjectsD') }}
          </p>
          <div class="mt-auto flex gap-2 pt-2">
            <span class="grid size-11 place-items-center rounded-xl bg-default text-xl font-bold text-primary ring-1 ring-primary-100 dark:ring-primary-900/60">+</span>
            <span
              v-for="l in ['en', 'de', 'zh']"
              :key="l"
              class="grid size-11 place-items-center rounded-xl bg-default ring-1 ring-primary-100 dark:ring-primary-900/60"
            >
              <FlagIcon
                :code="l"
                size="lg"
              />
            </span>
          </div>
        </div>
        <div :class="[lavender, 'flex flex-col gap-3 p-6']">
          <span :class="figure">3</span>
          <h3 class="text-lg font-semibold text-highlighted">
            {{ t('facts.langs') }}
          </h3>
          <p class="text-toned">
            {{ t('facts.langsD') }}
          </p>
          <div class="mt-auto flex gap-2 pt-2">
            <span
              v-for="l in ['UZ', 'RU', 'EN']"
              :key="l"
              class="rounded-lg bg-default px-2.5 py-1 text-sm font-semibold text-primary-700 ring-1 ring-primary-100 dark:text-primary-300 dark:ring-primary-900/60"
            >{{ l }}</span>
          </div>
        </div>
      </div>
    </UPageSection>

    <UPageSection
      v-if="EXAM_PREP"
      :headline="t('aud.teenTag')"
      :title="t('aud.teenTitle')"
      :description="t('aud.teenDesc')"
      :features="teens"
      orientation="horizontal"
      :links="[{ label: t('aud.teenCta'), to: '/welcome', trailingIcon: 'i-lucide-arrow-right' }]"
      :ui="section"
    >
      <div :class="[lavender, 'p-4 sm:p-8']">
        <img
          src="/img/test.webp"
          :alt="t('aud.teenTitle')"
          width="960"
          height="701"
          loading="lazy"
          class="w-full"
        >
      </div>
    </UPageSection>

    <UPageSection
      id="how"
      :ui="section"
      :title="t('how.title')"
    >
      <ol class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <li
          v-for="(s, i) in steps"
          :key="s.title"
          :class="[s.tone, 'tint-card relative flex flex-col gap-2 p-6']"
        >
          <div class="flex items-center justify-between">
            <span class="tone-chip size-12">
              <UIcon
                :name="s.icon"
                class="size-6"
              />
            </span>
            <span class="text-sm font-semibold text-muted tabular">0{{ i + 1 }}</span>
          </div>
          <h3 class="pt-2 text-lg font-semibold text-highlighted">
            {{ s.title }}
          </h3>
          <p class="text-sm text-toned">
            {{ s.description }}
          </p>
        </li>
      </ol>
    </UPageSection>

    <UPageSection
      id="try"
      :ui="section"
      :headline="t('try.headline')"
      :title="t('try.title')"
      :description="t('try.subtitle')"
    >
      <LandingTryIt />
    </UPageSection>

    <UPageSection
      :ui="section"
      :headline="t('feat.headline')"
      :title="t('feat.title')"
      :description="t('feat.subtitle')"
    >
      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div
          v-for="f in features"
          :key="f.title"
          :class="[f.tone, 'tint-card flex flex-col gap-2 p-6']"
        >
          <span class="tone-chip size-12">
            <UIcon
              :name="f.icon"
              class="size-6"
            />
          </span>
          <h3 class="pt-2 font-semibold text-highlighted">
            {{ f.title }}
          </h3>
          <p class="text-sm text-toned">
            {{ f.description }}
          </p>
        </div>
      </div>
    </UPageSection>

    <UPageSection
      id="parents"
      :headline="t('par.headline')"
      :title="t('par.title')"
      :description="t('par.desc')"
      :features="parents"
      orientation="horizontal"
      reverse
      :ui="section"
    >
      <div :class="[lavender, 'p-4 sm:p-8']">
        <img
          src="/img/parents.webp"
          :alt="t('par.title')"
          width="960"
          height="701"
          loading="lazy"
          class="w-full"
        >
      </div>
    </UPageSection>

    <UPageSection
      id="teachers"
      :ui="section"
    >
      <div :class="[lavender, 'grid items-center gap-8 overflow-hidden p-6 sm:p-10 lg:grid-cols-2']">
        <div class="space-y-4">
          <UBadge
            :label="t('teach.soon')"
            size="lg"
            variant="soft"
            class="rounded-full"
          />
          <h2 class="text-3xl font-semibold text-balance text-highlighted sm:text-4xl">
            {{ t('teach.title') }}
          </h2>
          <p class="text-lg text-toned">
            {{ t('teach.desc') }}
          </p>
          <UButton
            :label="t('teach.cta')"
            to="/#courses"
            size="lg"
            trailing-icon="i-lucide-arrow-right"
          />
        </div>
        <img
          src="/img/teacher.webp"
          :alt="t('teach.title')"
          width="960"
          height="701"
          loading="lazy"
          class="mx-auto w-full max-w-md"
        >
      </div>
    </UPageSection>

    <UPageSection
      id="faq"
      :ui="section"
    >
      <div class="grid gap-10 lg:grid-cols-[2fr_3fr]">
        <div class="space-y-4">
          <h2 class="text-3xl font-semibold text-highlighted sm:text-4xl">
            {{ t('faq.title') }}
          </h2>
          <p class="text-lg text-toned">
            {{ t('faq.sub') }}
          </p>
          <img
            src="/img/mascot-think.webp"
            alt=""
            width="512"
            height="512"
            loading="lazy"
            class="hidden w-48 lg:block"
          >
        </div>
        <UAccordion
          :items="faq"
          type="multiple"
          :ui="{
            root: 'space-y-3',
            item: 'rounded-2xl border-0 bg-default px-5 ring-1 ring-default data-[state=open]:ring-primary-200 dark:data-[state=open]:ring-primary-800',
            trigger: 'py-4 text-base font-semibold text-highlighted',
            trailingIcon: 'text-primary',
            body: 'pb-5 text-base text-toned'
          }"
        />
      </div>
    </UPageSection>

    <section class="px-2 pb-8 sm:px-4 sm:pb-12">
      <div class="bg-hero relative overflow-hidden rounded-3xl px-5 py-14 text-center sm:py-20">
        <div
          aria-hidden="true"
          class="brand-dots pointer-events-none absolute inset-0"
        />
        <div class="relative mx-auto max-w-2xl">
          <img
            src="/img/mascot-cheer.webp"
            alt=""
            width="160"
            height="160"
            loading="lazy"
            class="mx-auto size-32 drop-shadow-[0_16px_20px_rgb(20_5_60/0.4)]"
          >
          <h2 class="mt-4 text-3xl font-semibold text-balance text-white sm:text-5xl">
            {{ t('final.title') }}
          </h2>
          <p class="mx-auto mt-4 text-lg text-white/90">
            {{ t('final.subtitle') }}
          </p>
          <UButton
            :label="t('final.cta')"
            to="/welcome"
            size="xl"
            color="neutral"
            variant="outline"
            trailing-icon="i-lucide-arrow-right"
            class="mt-8 text-primary-700 ring-0 shadow-[0_10px_24px_-10px_rgb(30_10_80/0.6)] hover:bg-white/90 dark:bg-white dark:text-primary-700"
          />
        </div>
      </div>
    </section>
  </div>
</template>
