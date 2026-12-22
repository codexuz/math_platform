<script setup lang="ts">
/**
 * The pages around signing in: the logo, the language and one narrow column. `show` in a page's meta
 * adds the violet panel with the welcome pages on wide screens; on phones it is left out (`beside`,
 * the login) or comes first and fills the screen (`first`, /welcome).
 */
const { t } = useI18n()
const route = useRoute()
const show = computed(() => route.meta.show as 'beside' | 'first' | undefined)
/** From the welcome pages to the login, keeping where the visitor was going. */
const toLogin = () => navigateTo({ path: '/login', query: route.query })
</script>

<template>
  <div
    class="min-h-dvh bg-default"
    :class="show ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]' : ''"
  >
    <div
      v-if="show === 'first'"
      class="bg-hero flex min-h-dvh flex-col px-5 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      <div class="flex h-16 items-center justify-between">
        <AppLogo on-brand />
        <LangSwitch inverted />
      </div>
      <div class="flex flex-1 justify-center">
        <WelcomeShow @done="toLogin" />
      </div>
    </div>

    <aside
      v-if="show"
      class="hidden p-3 lg:block"
    >
      <div class="bg-hero sticky top-3 flex h-[calc(100dvh-1.5rem)] min-h-160 flex-col overflow-hidden rounded-3xl p-10">
        <AppLogo
          on-brand
          class="relative self-start"
        />
        <div class="relative flex flex-1 items-center justify-center">
          <WelcomeShow beside />
        </div>
      </div>
    </aside>

    <div
      class="min-h-dvh min-w-0 flex-col"
      :class="show === 'first' ? 'hidden lg:flex' : 'flex'"
    >
      <div class="flex h-16 items-center justify-between px-5 sm:px-8">
        <AppLogo :class="show ? 'lg:invisible' : ''" />
        <LangSwitch />
      </div>
      <UMain
        class="flex min-h-0 flex-1 justify-center px-5 pb-10 pt-6 sm:px-8"
        :class="show ? 'items-start sm:items-center sm:pt-0' : 'items-start sm:pt-10'"
      >
        <slot />
      </UMain>
      <p
        v-if="show"
        class="pb-6 text-center text-sm"
      >
        <NuxtLink
          to="/privacy"
          class="inline-flex min-h-11 items-center px-3 text-muted underline-offset-4 hover:text-highlighted hover:underline"
          data-testid="privacy"
        >{{ t('priv.title') }}</NuxtLink>
      </p>
    </div>
  </div>
</template>
