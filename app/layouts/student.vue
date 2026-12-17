<script setup lang="ts">
/**
 * The student app: a dodger-blue sidebar on large screens (exam switcher, sections, the student),
 * and on phones a slim top bar with a bottom tab bar.
 */
const { t } = useI18n()
const { goal } = useGoal()
const route = useRoute()
const more = ref(false)
const initial = computed(() => (goal.value.name || 'M').slice(0, 1).toUpperCase())
const gradeLabel = computed(() => goal.value.grade >= 12 ? t('onb.leaver') : t('onb.gradeN', { n: goal.value.grade }))
const tabs = computed(() => [
  { label: t('app.home'), icon: 'i-lucide-house', to: '/app' },
  { label: t('app.practise'), icon: 'i-lucide-zap', to: '/app/practice' },
  { label: t('app.mocks'), icon: 'i-lucide-clipboard-check', to: '/app/mocks' },
  { label: t('app.progress'), icon: 'i-lucide-chart-column', to: '/app/analytics' }
])
const isTab = (to: string) => to === '/app' ? route.path === '/app' : route.path.startsWith(to)
watch(() => route.path, () => { more.value = false })
</script>

<template>
  <div class="min-h-dvh bg-slate-50 text-ink">
    <!-- Sidebar -->
    <aside class="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col overflow-hidden bg-dodger-600 lg:flex">
      <div
        class="pointer-events-none absolute -right-24 top-1/3 size-64 rounded-full bg-dodger-400/30 blur-3xl"
        aria-hidden="true"
      />
      <div class="relative flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-5">
        <div class="px-2">
          <AppLogo inverted />
        </div>
        <StudentExamSwitch class="mx-1" />
        <StudentNavList />
      </div>
      <div class="relative flex items-center gap-3 border-t border-white/15 px-4 py-3">
        <span class="grid size-10 place-items-center rounded-full bg-sun-400 font-black text-ink">{{ initial }}</span>
        <div class="min-w-0 flex-1">
          <p class="truncate font-bold text-white">
            {{ goal.name || 'Mathmee' }}
          </p>
          <p class="truncate text-xs text-white/75">
            {{ gradeLabel }}
          </p>
        </div>
        <UButton
          to="/onboarding"
          icon="i-lucide-settings"
          variant="ghost"
          color="neutral"
          class="text-white hover:bg-white/10"
          :aria-label="t('app.settings')"
        />
      </div>
    </aside>

    <!-- Phone top bar -->
    <header class="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-slate-200/70 bg-white/90 px-4 backdrop-blur lg:hidden">
      <AppLogo />
      <div class="ml-auto flex items-center gap-1.5">
        <span class="flex items-center gap-1 rounded-full bg-flame px-2.5 py-1 text-sm font-extrabold text-white"><UIcon
          name="i-lucide-flame"
          class="size-4"
        />7</span>
        <LangSwitch />
      </div>
    </header>

    <div class="lg:pl-64">
      <!-- Desktop top bar -->
      <div class="sticky top-0 z-30 hidden h-16 items-center gap-3 border-b border-slate-200/70 bg-slate-50/90 px-8 backdrop-blur lg:flex">
        <div class="flex w-full max-w-sm items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm text-slate-400 ring-1 ring-slate-200">
          <UIcon
            name="i-lucide-search"
            class="size-4"
          />{{ t('app.bank') }}…
        </div>
        <div class="ml-auto flex items-center gap-2">
          <span class="flex items-center gap-1.5 rounded-full bg-xp/15 px-3 py-1.5 text-sm font-extrabold text-[#a87700]"><UIcon
            name="i-lucide-zap"
            class="size-4"
          />240 XP</span>
          <span class="flex items-center gap-1.5 rounded-full bg-flame px-3 py-1.5 text-sm font-extrabold text-white"><UIcon
            name="i-lucide-flame"
            class="size-4"
          />7</span>
          <LangSwitch />
        </div>
      </div>
      <main class="mx-auto max-w-7xl px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">
        <slot />
      </main>
    </div>

    <!-- Phone tab bar -->
    <nav
      class="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
      aria-label="Tabs"
    >
      <ul class="grid grid-cols-5">
        <li
          v-for="tab in tabs"
          :key="tab.to"
        >
          <NuxtLink
            :to="tab.to"
            class="flex flex-col items-center gap-0.5 py-2 text-[0.7rem] font-bold"
            :class="isTab(tab.to) ? 'text-dodger-600' : 'text-slate-500'"
          >
            <span
              class="grid h-8 w-12 place-items-center rounded-full"
              :class="isTab(tab.to) ? 'bg-dodger-100' : ''"
            ><UIcon
              :name="tab.icon"
              class="size-5"
            /></span>
            <span class="max-w-full truncate px-1">{{ tab.label }}</span>
          </NuxtLink>
        </li>
        <li>
          <button
            type="button"
            class="flex w-full flex-col items-center gap-0.5 py-2 text-[0.7rem] font-bold text-slate-500"
            @click="more = true"
          >
            <span class="grid h-8 w-12 place-items-center rounded-full"><UIcon
              name="i-lucide-layout-grid"
              class="size-5"
            /></span>
            {{ t('app.more') }}
          </button>
        </li>
      </ul>
    </nav>
    <USlideover
      v-model:open="more"
      side="bottom"
      :title="t('app.more')"
      :ui="{ content: 'max-h-[85dvh] rounded-t-3xl' }"
    >
      <template #body>
        <div class="mb-5 rounded-2xl bg-dodger-600 p-2">
          <StudentExamSwitch />
        </div>
        <StudentNavList
          :dark="false"
          @navigate="more = false"
        />
      </template>
    </USlideover>
  </div>
</template>
