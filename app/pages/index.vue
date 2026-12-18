<script setup lang="ts">
const { t } = useI18n()
const site = useRuntimeConfig().public
useSeoMeta({
  title: () => `${site.siteName} — ${t('seo.title')}`,
  description: () => t('seo.description'),
  ogTitle: () => `${site.siteName} — ${t('seo.title')}`,
  ogDescription: () => t('seo.description'),
  ogImage: `${site.siteUrl}/img/hero.webp`
})

const examTones = ['tone-blue', 'tone-grass', 'tone-grape']
const exams = computed(() => EXAMS.map((e, i) => ({
  key: e.key,
  tone: examTones[i % examTones.length],
  image: e.image,
  title: t(`exams.${e.key}.name`),
  description: t(`exams.${e.key}.desc`),
  grades: t('exams.grades', { from: e.grades[0], to: e.grades[1] })
})))
const steps = computed(() => [
  { icon: 'i-lucide-scan-search', tone: 'tone-blue', title: t('how.s1'), description: t('how.s1d') },
  { icon: 'i-lucide-calendar-check', tone: 'tone-grass', title: t('how.s2'), description: t('how.s2d') },
  { icon: 'i-lucide-timer', tone: 'tone-sun', title: t('how.s3'), description: t('how.s3d') },
  { icon: 'i-lucide-clipboard-check', tone: 'tone-red', title: t('how.s4'), description: t('how.s4d') }
])
const features = computed(() => [
  { tone: 'tone-blue', icon: 'i-lucide-clipboard-check', title: t('feat.mocks'), description: t('feat.mocksD') },
  { tone: 'tone-grass', icon: 'i-lucide-zap', title: t('feat.drills'), description: t('feat.drillsD') },
  { tone: 'tone-grape', icon: 'i-lucide-list-ordered', title: t('feat.solutions'), description: t('feat.solutionsD') },
  { tone: 'tone-rose', icon: 'i-lucide-rotate-ccw', title: t('feat.mistakes'), description: t('feat.mistakesD') },
  { tone: 'tone-teal', icon: 'i-lucide-chart-column', title: t('feat.analytics'), description: t('feat.analyticsD') },
  { tone: 'tone-orange', icon: 'i-lucide-flame', title: t('feat.streak'), description: t('feat.streakD') },
  { tone: 'tone-sky', icon: 'i-lucide-sparkles', title: t('feat.tutor'), description: t('feat.tutorD'), soon: true },
  { tone: 'tone-pink', icon: 'i-lucide-users', title: t('feat.classes'), description: t('feat.classesD'), soon: true }
])
const teens = computed(() => [
  { icon: 'i-lucide-timer', title: t('aud.teen1') },
  { icon: 'i-lucide-target', title: t('aud.teen2') },
  { icon: 'i-lucide-list-ordered', title: t('aud.teen3') }
])
const parents = computed(() => [
  { icon: 'i-lucide-users-round', title: t('par.b1') },
  { icon: 'i-lucide-shield-check', title: t('par.b2') },
  { icon: 'i-simple-icons-telegram', title: t('par.b3') }
])
const faq = computed(() => [1, 2, 3, 4, 5].map(n => ({ label: t(`faq.q${n}`), content: t(`faq.a${n}`) })))
</script>

<template>
  <div>
    <UPageHero
      orientation="horizontal"
      :title="t('hero.title')"
      :description="t('hero.subtitle')"
      class="bg-brand relative mx-2 mt-2 overflow-hidden rounded-[2rem] sm:mx-4"
      :ui="{ title: 'text-4xl text-white sm:text-6xl tracking-tight', description: 'text-white/85', container: 'py-14 sm:py-20 lg:py-24' }"
    >
      <template #headline>
        <UBadge
          :label="t('hero.badge')"
          size="lg"
          icon="i-lucide-award"
          class="max-w-full bg-white/15 text-white"
          :ui="{ label: 'truncate' }"
        />
      </template>
      <template #footer>
        <div class="flex flex-wrap gap-3">
          <UButton
            :label="t('hero.cta')"
            to="/onboarding"
            size="xl"
            color="neutral"
            variant="outline"
            class="text-primary-700 ring-0 shadow-[0_10px_24px_-10px_rgb(30_10_80/0.6)] hover:bg-white/90"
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
        <p class="mt-4 text-sm text-white/75">
          {{ t('hero.note') }}
        </p>
      </template>
      <div class="relative mx-auto w-full max-w-xl">
        <img
          src="/img/prep/hero-prep.webp"
          :alt="t('hero.imgAlt')"
          width="960"
          height="700"
          class="w-full drop-shadow-[0_24px_30px_rgb(30_10_80/0.35)]"
          fetchpriority="high"
        >
        <UBadge
          :label="t('hero.chipRight')"
          icon="i-lucide-check"
          color="success"
          size="xl"
          class="absolute left-2 top-8 shadow-lg sm:left-0"
        />
        <UBadge
          :label="t('hero.chipXp')"
          icon="i-lucide-zap"
          color="secondary"
          size="xl"
          class="absolute right-2 top-1/3 shadow-lg"
        />
        <UBadge
          :label="t('hero.chipStreak')"
          icon="i-lucide-flame"
          color="warning"
          size="xl"
          class="absolute bottom-6 left-6 shadow-lg"
        />
      </div>
    </UPageHero>

    <UPageSection
      id="exams"
      :headline="t('exams.headline')"
      :title="t('exams.title')"
      :description="t('exams.subtitle')"
    >
      <div class="grid gap-4 md:grid-cols-3">
        <NuxtLink
          v-for="e in exams"
          :key="e.key"
          to="/onboarding"
          :class="[e.tone, 'tint-card group flex flex-col gap-3 p-6 transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary']"
          :data-testid="`exam-${e.key}`"
        >
          <img
            :src="e.image"
            alt=""
            class="size-20 object-contain transition-transform duration-200 group-hover:scale-105"
          >
          <h3 class="tint-ink text-xl font-extrabold">
            {{ e.title }}
          </h3>
          <p class="text-toned">
            {{ e.description }}
          </p>
          <div class="mt-auto flex flex-wrap items-center gap-2 pt-2">
            <span class="rounded-full bg-default px-3 py-1 text-sm font-bold text-highlighted ring-[1.5px] ring-(--tone-ring)">{{ e.grades }}</span>
            <span class="inline-flex items-center gap-1 rounded-full bg-default px-3 py-1 text-sm font-bold text-success ring-[1.5px] ring-(--tone-ring)">
              <UIcon
                name="i-lucide-check"
                class="size-4"
              />
              {{ t('exams.ready') }}
            </span>
            <UIcon
              name="i-lucide-arrow-right"
              class="tint-ink ms-auto size-5 transition-transform duration-200 group-hover:translate-x-1"
            />
          </div>
        </NuxtLink>
      </div>
    </UPageSection>

    <UPageSection
      :headline="t('aud.teenTag')"
      :title="t('aud.teenTitle')"
      :description="t('aud.teenDesc')"
      :features="teens"
      orientation="horizontal"
      :links="[{ label: t('aud.teenCta'), to: '/onboarding', trailingIcon: 'i-lucide-arrow-right' }]"
      class="bg-muted/40"
    >
      <img
        src="/img/mock.webp"
        :alt="t('aud.teenTitle')"
        width="960"
        height="700"
        loading="lazy"
        class="w-full mix-blend-multiply dark:mix-blend-normal"
      >
    </UPageSection>

    <UPageSection
      id="how"
      :headline="t('how.headline')"
      :title="t('how.title')"
      class="bg-muted/40"
    >
      <ol class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <li
          v-for="(s, i) in steps"
          :key="s.title"
          :class="[s.tone, 'tint-card relative space-y-2 p-5']"
        >
          <div class="flex items-center justify-between">
            <span class="grid size-11 place-items-center rounded-xl bg-default ring-[1.5px] ring-(--tone-ring)">
              <UIcon
                :name="s.icon"
                class="tint-ink size-5"
              />
            </span>
            <span class="tint-ink text-3xl font-extrabold opacity-40 tabular">{{ i + 1 }}</span>
          </div>
          <h3 class="tint-ink pt-1 text-lg font-extrabold">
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
      :headline="t('try.headline')"
      :title="t('try.title')"
      :description="t('try.subtitle')"
    >
      <LandingTryIt />
    </UPageSection>

    <UPageSection
      :headline="t('feat.headline')"
      :title="t('feat.title')"
      :description="t('feat.subtitle')"
      class="bg-muted/40"
    >
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div
          v-for="f in features"
          :key="f.title"
          :class="[f.tone, 'tint-card flex flex-col gap-2 p-5']"
        >
          <span class="grid size-11 place-items-center rounded-xl bg-default ring-[1.5px] ring-(--tone-ring)">
            <UIcon
              :name="f.icon"
              class="tint-ink size-5"
            />
          </span>
          <h3 class="tint-ink pt-1 font-extrabold">
            {{ f.title }}
          </h3>
          <p class="text-sm text-toned">
            {{ f.description }}
          </p>
          <UBadge
            v-if="f.soon"
            :label="t('feat.soon')"
            color="neutral"
            variant="outline"
            class="mt-auto self-start"
          />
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
    >
      <img
        src="/img/parents.webp"
        :alt="t('par.title')"
        width="960"
        height="700"
        loading="lazy"
        class="w-full mix-blend-multiply dark:mix-blend-normal"
      >
    </UPageSection>

    <UPageSection id="teachers">
      <UPageCTA
        :title="t('teach.title')"
        :description="t('teach.desc')"
        orientation="horizontal"
        variant="subtle"
        :links="[{ label: t('teach.cta'), to: '/onboarding', color: 'neutral', trailingIcon: 'i-lucide-arrow-right' }]"
      >
        <img
          src="/img/teacher.webp"
          :alt="t('teach.title')"
          width="960"
          height="700"
          loading="lazy"
          class="mx-auto w-full max-w-sm mix-blend-multiply dark:mix-blend-normal"
        >
      </UPageCTA>
    </UPageSection>

    <UPageSection
      id="faq"
      :title="t('faq.title')"
      class="bg-muted/40"
    >
      <UAccordion
        :items="faq"
        type="multiple"
        class="mx-auto max-w-3xl"
        :ui="{ trigger: 'text-base font-semibold', body: 'text-muted text-base' }"
      />
    </UPageSection>

    <UPageSection>
      <UPageCTA
        :title="t('final.title')"
        :description="t('final.subtitle')"
        variant="solid"
        :links="[{ label: t('final.cta'), to: '/onboarding', size: 'xl', color: 'neutral', variant: 'outline', class: 'bg-default text-highlighted hover:bg-default/90' }]"
        class="overflow-hidden"
      >
        <template #top>
          <img
            src="/img/mascot-cheer.webp"
            alt=""
            width="160"
            height="160"
            loading="lazy"
            class="mx-auto size-32 rounded-full bg-white"
          >
        </template>
      </UPageCTA>
    </UPageSection>
  </div>
</template>
