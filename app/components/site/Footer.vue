<script setup lang="ts">
const { t } = useI18n()
const year = new Date().getFullYear()
const name = useRuntimeConfig().public.siteName as string
</script>

<template>
  <footer class="bg-ink text-white/75">
    <div class="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8">
      <div class="space-y-4">
        <AppLogo inverted />
        <p class="max-w-xs text-sm leading-relaxed">
          {{ t('foot.tagline') }}
        </p>
        <LangSwitch inverted />
      </div>
      <div>
        <h3 class="mb-3 text-sm font-bold text-white">
          {{ t('foot.product') }}
        </h3>
        <ul class="space-y-2 text-sm">
          <li>
            <NuxtLink
              to="/#exams"
              class="hover:text-white"
            >{{ t('nav.exams') }}</NuxtLink>
          </li>
          <li>
            <NuxtLink
              to="/#kids"
              class="hover:text-white"
            >{{ t('nav.kids') }}</NuxtLink>
          </li>
          <li>
            <NuxtLink
              to="/#teachers"
              class="hover:text-white"
            >{{ t('nav.teachers') }}</NuxtLink>
          </li>
        </ul>
      </div>
      <div>
        <h3 class="mb-3 text-sm font-bold text-white">
          {{ t('foot.help') }}
        </h3>
        <ul class="space-y-2 text-sm">
          <li>
            <NuxtLink
              to="/#how"
              class="hover:text-white"
            >{{ t('nav.how') }}</NuxtLink>
          </li>
          <li>
            <NuxtLink
              to="/#faq"
              class="hover:text-white"
            >{{ t('nav.faq') }}</NuxtLink>
          </li>
        </ul>
      </div>
      <div>
        <h3 class="mb-3 text-sm font-bold text-white">
          {{ t('foot.contact') }}
        </h3>
        <ul class="space-y-2 text-sm">
          <li class="flex items-center gap-2">
            <UIcon
              name="i-lucide-send"
              class="size-4"
            /> Telegram
          </li>
          <li class="flex items-center gap-2">
            <UIcon
              name="i-lucide-instagram"
              class="size-4"
            /> Instagram
          </li>
        </ul>
      </div>
    </div>
    <div class="border-t border-white/10">
      <p class="mx-auto max-w-7xl px-4 py-5 text-xs sm:px-6 lg:px-8">
        © {{ year }} {{ name }}. {{ t('foot.rights') }}
      </p>
    </div>
  </footer>
</template>
