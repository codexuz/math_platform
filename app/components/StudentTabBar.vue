<script setup lang="ts">
/** The phone tab bar, as in the app: the path, practice, the ranking, missions and the profile. */
const { t } = useI18n()
const route = useRoute()
const { tabs } = useStudentNav()
const isActive = (to: string) => (to === '/app' ? route.path === to : route.path === to || route.path.startsWith(`${to}/`))
</script>

<template>
  <nav
    class="fixed inset-x-0 bottom-0 z-40 border-t border-default bg-default pb-[env(safe-area-inset-bottom)] lg:hidden"
    :aria-label="t('nav2.tabs')"
    data-testid="tab-bar"
  >
    <ul class="mx-auto grid max-w-xl grid-cols-5">
      <li
        v-for="item in tabs"
        :key="item.to"
      >
        <NuxtLink
          :to="item.to"
          :aria-current="isActive(item.to) ? 'page' : undefined"
          class="flex h-16 flex-col items-center justify-center gap-0.5 text-xs font-semibold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
          :class="isActive(item.to) ? 'text-primary' : 'text-muted'"
        >
          <span class="relative">
            <UIcon
              :name="item.icon"
              class="block size-6"
            />
            <span
              v-if="item.badge"
              class="absolute -right-2.5 -top-1 grid min-w-4.5 place-items-center rounded-full bg-error px-1 text-[0.7rem] font-bold leading-4.5 text-white"
            >{{ item.badge }}</span>
          </span>
          {{ item.label }}
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>
