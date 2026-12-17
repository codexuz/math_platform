<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <section
    id="exams"
    class="scroll-mt-20 bg-white py-20 sm:py-24"
  >
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <LandingSectionTitle
        :title="t('exams.title')"
        :subtitle="t('exams.subtitle')"
      />
      <div class="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <NuxtLink
          v-for="e in EXAMS"
          :key="e.key"
          :to="`/onboarding?exam=${e.key}`"
          class="group relative grid grid-cols-[auto_1fr] gap-x-4 rounded-3xl border-2 border-slate-100 bg-white p-4 sm:flex sm:flex-col sm:p-5 transition hover:-translate-y-1 hover:border-dodger-200 hover:shadow-[0_18px_40px_-18px_rgb(30_144_255/0.45)]"
          :data-testid="`exam-${e.key}`"
        >
          <span
            class="row-span-4 grid size-12 place-items-center rounded-2xl shadow-sm sm:size-14"
            :class="e.tone"
          >
            <UIcon
              :name="e.icon"
              class="size-7"
            />
          </span>
          <h3 class="text-lg sm:mt-5 font-extrabold leading-tight text-ink">
            {{ t(`exams.${e.key}.name`) }}
          </h3>
          <span class="mt-2 w-fit rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600">
            {{ t('exams.grades', { from: e.grades[0], to: e.grades[1] }) }}
          </span>
          <p class="mt-2 flex-1 text-sm sm:mt-3 leading-relaxed text-slate-600">
            {{ t(`exams.${e.key}.desc`) }}
          </p>
          <span class="mt-4 hidden size-9 place-items-center rounded-full bg-dodger-50 sm:grid text-dodger-600 transition group-hover:bg-dodger-500 group-hover:text-white">
            <UIcon
              name="i-lucide-arrow-right"
              class="size-4"
            />
          </span>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
