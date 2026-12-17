<script setup lang="ts">
/** The public header: transparent over the blue hero, white once the page scrolls. */
const { t } = useI18n()
const scrolled = ref(false)
const open = ref(false)
const onScroll = () => { scrolled.value = window.scrollY > 24 }
onMounted(() => { onScroll(); window.addEventListener('scroll', onScroll, { passive: true }) })
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))

const links = computed(() => [
  { label: t('nav.exams'), to: '/#exams' },
  { label: t('nav.kids'), to: '/#kids' },
  { label: t('nav.how'), to: '/#how' },
  { label: t('nav.teachers'), to: '/#teachers' },
  { label: t('nav.faq'), to: '/#faq' }
])
const light = computed(() => !scrolled.value)
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-200"
    :class="light ? 'bg-transparent' : 'bg-white/90 shadow-[0_1px_0_rgb(15_37_71/0.08)] backdrop-blur-md'"
  >
    <div class="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:h-[4.5rem] lg:px-8">
      <AppLogo :inverted="light" />
      <nav
        class="ml-6 hidden items-center gap-1 lg:flex"
        aria-label="Main"
      >
        <NuxtLink
          v-for="l in links"
          :key="l.to"
          :to="l.to"
          class="rounded-lg px-3 py-2 text-[0.95rem] font-semibold transition-colors"
          :class="light ? 'text-white/90 hover:bg-white/15 hover:text-white' : 'text-ink/80 hover:bg-dodger-50 hover:text-dodger-600'"
        >
          {{ l.label }}
        </NuxtLink>
      </nav>
      <div class="ml-auto flex items-center gap-1.5 sm:gap-2">
        <LangSwitch :inverted="light" />
        <UButton
          to="/app"
          :label="t('nav.login')"
          variant="ghost"
          color="neutral"
          class="hidden sm:inline-flex"
          :class="light ? 'text-white hover:bg-white/15' : ''"
        />
        <NuxtLink
          to="/onboarding"
          class="btn-press hidden rounded-xl bg-sun-400 px-4 py-2.5 text-sm font-extrabold text-ink sm:inline-flex [--edge:var(--color-sun-600)]"
        >
          {{ t('nav.start') }}
        </NuxtLink>
        <UButton
          icon="i-lucide-menu"
          variant="ghost"
          color="neutral"
          class="lg:hidden"
          :class="light ? 'text-white hover:bg-white/15' : ''"
          :aria-label="t('nav.menu')"
          @click="open = true"
        />
      </div>
    </div>

    <USlideover
      v-model:open="open"
      side="right"
      :title="t('nav.menu')"
      :ui="{ content: 'max-w-xs' }"
    >
      <template #body>
        <nav
          class="flex flex-col gap-1"
          aria-label="Mobile"
        >
          <NuxtLink
            v-for="l in links"
            :key="l.to"
            :to="l.to"
            class="rounded-xl px-3 py-3 text-lg font-bold text-ink hover:bg-dodger-50"
            @click="open = false"
          >
            {{ l.label }}
          </NuxtLink>
        </nav>
      </template>
      <template #footer>
        <div class="grid w-full gap-2">
          <NuxtLink
            to="/onboarding"
            class="btn-press rounded-xl bg-sun-400 py-3 text-center font-extrabold text-ink [--edge:var(--color-sun-600)]"
            @click="open = false"
          >
            {{ t('nav.start') }}
          </NuxtLink>
          <UButton
            to="/app"
            :label="t('nav.login')"
            variant="soft"
            block
            size="lg"
            @click="open = false"
          />
        </div>
      </template>
    </USlideover>
  </header>
</template>
