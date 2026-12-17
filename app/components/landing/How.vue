<script setup lang="ts">
const { t } = useI18n()
const steps = [
  { k: 's1', icon: 'i-lucide-scan-search', tone: 'bg-dodger-500' },
  { k: 's2', icon: 'i-lucide-route', tone: 'bg-violet-500' },
  { k: 's3', icon: 'i-lucide-timer', tone: 'bg-orange-500' },
  { k: 's4', icon: 'i-lucide-trophy', tone: 'bg-emerald-500' }
]
</script>

<template>
  <section
    id="how"
    class="scroll-mt-20 bg-slate-50 py-20 sm:py-24"
  >
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <LandingSectionTitle :title="t('how.title')" />
      <ol class="relative mt-14 grid gap-8 md:grid-cols-4 md:gap-6">
        <div
          class="absolute left-[12%] right-[12%] top-8 hidden border-t-[3px] border-dashed border-dodger-200 md:block"
          aria-hidden="true"
        />
        <li
          v-for="(s, i) in steps"
          :key="s.k"
          class="relative flex gap-4 md:flex-col md:items-center md:text-center"
        >
          <span
            class="relative grid size-16 shrink-0 place-items-center rounded-2xl text-white shadow-lg"
            :class="s.tone"
          >
            <UIcon
              :name="s.icon"
              class="size-8"
            />
            <span class="absolute -right-2 -top-2 grid size-7 place-items-center rounded-full bg-ink text-sm font-black text-white ring-4 ring-slate-50">{{ i + 1 }}</span>
          </span>
          <div>
            <h3 class="text-xl font-extrabold text-ink md:mt-4">
              {{ t(`how.${s.k}`) }}
            </h3>
            <p class="mt-1.5 text-slate-600">
              {{ t(`how.${s.k}d`) }}
            </p>
          </div>
        </li>
      </ol>
    </div>
  </section>
</template>
