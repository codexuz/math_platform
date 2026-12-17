<script setup lang="ts">
const { t } = useI18n()
const faq = computed(() => [1, 2, 3, 4, 5].map(i => ({ label: t(`faq.q${i}`), content: t(`faq.a${i}`) })))
</script>

<template>
  <div>
    <!-- Teachers -->
    <section
      id="teachers"
      class="scroll-mt-20 bg-white pt-20 sm:pt-24"
    >
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="relative flex flex-col items-start gap-6 overflow-hidden rounded-[2rem] bg-ink p-8 text-white sm:p-12 lg:flex-row lg:items-center">
          <div
            class="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-dodger-500/30 blur-2xl"
            aria-hidden="true"
          />
          <span class="grid size-16 shrink-0 place-items-center rounded-2xl bg-white/10"><UIcon
            name="i-lucide-presentation"
            class="size-8 text-sun-300"
          /></span>
          <div class="relative flex-1">
            <h2 class="text-2xl font-extrabold sm:text-3xl">
              {{ t('teach.title') }}
            </h2>
            <p class="mt-2 max-w-2xl text-white/75">
              {{ t('teach.desc') }}
            </p>
          </div>
          <NuxtLink
            to="/onboarding"
            class="btn-press relative rounded-2xl bg-white px-6 py-3.5 font-extrabold text-ink [--edge:var(--color-slate-300)]"
          >
            {{ t('teach.cta') }}
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section
      id="faq"
      class="scroll-mt-20 bg-white py-20 sm:py-24"
    >
      <div class="mx-auto max-w-3xl px-4 sm:px-6">
        <LandingSectionTitle :title="t('faq.title')" />
        <UAccordion
          :items="faq"
          class="mt-10"
          :ui="{ item: 'mb-3 rounded-2xl border-2 border-slate-100 bg-white px-5 last:mb-0', trigger: 'py-4 text-base font-extrabold text-ink', body: 'pb-4 text-slate-600 text-base' }"
        />
      </div>
    </section>

    <!-- Final call -->
    <section class="bg-white pb-20 sm:pb-24">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="relative overflow-hidden rounded-[2.25rem] bg-dodger-500 px-6 py-14 text-center text-white sm:px-12 sm:py-20">
          <MathShapes />
          <div class="relative">
            <span class="mx-auto grid size-32 place-items-center rounded-full bg-white shadow-[0_12px_30px_-10px_rgb(15_37_71/0.5)]"><PikoMascot
              mood="cheer"
              :size="96"
            /></span>
            <h2 class="display mt-4 text-3xl sm:text-5xl">
              {{ t('final.title') }}
            </h2>
            <p class="mx-auto mt-3 max-w-xl text-lg text-white/85">
              {{ t('final.subtitle') }}
            </p>
            <NuxtLink
              to="/onboarding"
              class="btn-press mt-8 inline-flex items-center gap-2 rounded-2xl bg-sun-400 px-8 py-4 text-lg font-extrabold text-ink [--edge:var(--color-sun-600)]"
            >
              {{ t('final.cta') }} <UIcon
                name="i-lucide-arrow-right"
                class="size-5"
              />
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
