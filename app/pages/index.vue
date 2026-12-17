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

const exams = computed(() => EXAMS.map(e => ({
  key: e.key,
  icon: e.icon,
  title: t(`exams.${e.key}.name`),
  description: t(`exams.${e.key}.desc`),
  grades: t('exams.grades', { from: e.grades[0], to: e.grades[1] }),
  ready: e.key === 'ms'
})))
const steps = computed(() => [
  { icon: 'i-lucide-scan-search', title: t('how.s1'), description: t('how.s1d') },
  { icon: 'i-lucide-calendar-check', title: t('how.s2'), description: t('how.s2d') },
  { icon: 'i-lucide-timer', title: t('how.s3'), description: t('how.s3d') },
  { icon: 'i-lucide-clipboard-check', title: t('how.s4'), description: t('how.s4d') }
])
const features = computed(() => [
  { icon: 'i-lucide-clipboard-check', title: t('feat.mocks'), description: t('feat.mocksD') },
  { icon: 'i-lucide-zap', title: t('feat.drills'), description: t('feat.drillsD') },
  { icon: 'i-lucide-list-ordered', title: t('feat.solutions'), description: t('feat.solutionsD') },
  { icon: 'i-lucide-rotate-ccw', title: t('feat.mistakes'), description: t('feat.mistakesD') },
  { icon: 'i-lucide-chart-column', title: t('feat.analytics'), description: t('feat.analyticsD') },
  { icon: 'i-lucide-flame', title: t('feat.streak'), description: t('feat.streakD') },
  { icon: 'i-lucide-sparkles', title: t('feat.tutor'), description: t('feat.tutorD'), soon: true },
  { icon: 'i-lucide-users', title: t('feat.classes'), description: t('feat.classesD'), soon: true }
])
const kids = computed(() => [
  { icon: 'i-lucide-volume-2', title: t('aud.kids1') },
  { icon: 'i-lucide-star', title: t('aud.kids2') },
  { icon: 'i-lucide-calendar-heart', title: t('aud.kids3') }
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
      :links="[
        { label: t('hero.cta'), to: '/onboarding', size: 'xl', trailingIcon: 'i-lucide-arrow-right' },
        { label: t('hero.secondary'), to: '/login', size: 'xl', color: 'neutral', variant: 'subtle' }
      ]"
      class="bg-gradient-to-b from-primary-50 to-default dark:from-primary-950/40"
      :ui="{ title: 'text-4xl sm:text-6xl tracking-tight', container: 'py-16 sm:py-20 lg:py-24' }"
    >
      <template #headline>
        <UBadge
          :label="t('hero.badge')"
          variant="subtle"
          size="lg"
          icon="i-lucide-award"
        />
      </template>
      <template #footer>
        <p class="text-sm text-muted">
          {{ t('hero.note') }}
        </p>
      </template>
      <div class="relative mx-auto w-full max-w-xl">
        <img
          src="/img/hero.webp"
          :alt="t('hero.imgAlt')"
          width="960"
          height="700"
          class="w-full mix-blend-multiply dark:mix-blend-normal dark:rounded-xl"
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
      <UPageGrid>
        <UPageCard
          v-for="e in exams"
          :key="e.key"
          :icon="e.icon"
          :title="e.title"
          :description="e.description"
          :to="e.ready ? '/onboarding' : undefined"
          :spotlight="e.ready"
          spotlight-color="primary"
          :variant="e.ready ? 'outline' : 'subtle'"
          :data-testid="`exam-${e.key}`"
        >
          <template #footer>
            <div class="flex flex-wrap gap-2">
              <UBadge
                :label="e.grades"
                color="neutral"
                variant="soft"
              />
              <UBadge
                :label="e.ready ? t('exams.ready') : t('exams.soon')"
                :color="e.ready ? 'success' : 'neutral'"
                :variant="e.ready ? 'soft' : 'outline'"
              />
            </div>
          </template>
        </UPageCard>
      </UPageGrid>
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
      :headline="t('aud.kidsTag')"
      :title="t('aud.kidsTitle')"
      :description="t('aud.kidsDesc')"
      :features="kids"
      orientation="horizontal"
      reverse
      :links="[{ label: t('aud.kidsCta'), to: '/onboarding', color: 'neutral', variant: 'subtle', trailingIcon: 'i-lucide-arrow-right' }]"
    >
      <img
        src="/img/kids.webp"
        :alt="t('aud.kidsTitle')"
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
      :features="steps"
      class="bg-muted/40"
    />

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
      <UPageGrid class="lg:grid-cols-4">
        <UPageCard
          v-for="f in features"
          :key="f.title"
          :icon="f.icon"
          :title="f.title"
          :description="f.description"
          variant="subtle"
        >
          <template
            v-if="f.soon"
            #footer
          >
            <UBadge
              :label="t('feat.soon')"
              color="neutral"
              variant="outline"
            />
          </template>
        </UPageCard>
      </UPageGrid>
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
