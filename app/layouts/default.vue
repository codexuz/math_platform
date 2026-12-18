<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const { t } = useI18n()
const { loggedIn, user } = useUserSession()
const items = computed<NavigationMenuItem[]>(() => [
  { label: t('nav.exams'), to: '/#exams', active: false },
  { label: t('nav.how'), to: '/#how', active: false },
  { label: t('nav.try'), to: '/#try', active: false },
  { label: t('nav.parents'), to: '/#parents', active: false },
  { label: t('nav.faq'), to: '/#faq', active: false }
])
const home = computed(() => (user.value?.role === 'admin' ? '/admin' : '/app'))
const year = new Date().getFullYear()
const columns = computed(() => [
  { label: t('foot.product'), children: [{ label: t('nav.exams'), to: '/#exams' }, { label: t('nav.how'), to: '/#how' }, { label: t('nav.try'), to: '/#try' }] },
  { label: t('foot.help'), children: [{ label: t('nav.faq'), to: '/#faq' }, { label: t('nav.parents'), to: '/#parents' }, { label: t('nav.teachers'), to: '/#teachers' }] },
  { label: t('foot.account'), children: [{ label: t('nav.login'), to: '/login' }, { label: t('nav.register'), to: '/onboarding' }] }
])
</script>

<template>
  <div>
    <UHeader :toggle="{ color: 'neutral', variant: 'ghost' }">
      <template #title>
        <AppLogo to="" />
      </template>

      <UNavigationMenu
        :items="items"
        variant="link"
      />

      <template #right>
        <LangSwitch />
        <template v-if="loggedIn">
          <UButton
            :to="home"
            :label="t('nav.open')"
            trailing-icon="i-lucide-arrow-right"
          />
        </template>
        <template v-else>
          <UButton
            to="/login"
            :label="t('nav.login')"
            color="neutral"
            variant="outline"
            class="hidden sm:inline-flex"
          />
          <UButton
            to="/onboarding"
            :label="t('nav.register')"
            class="hidden sm:inline-flex"
          />
        </template>
      </template>

      <template #body>
        <UNavigationMenu
          :items="items"
          orientation="vertical"
          class="-mx-2.5"
        />
        <USeparator class="my-4" />
        <div class="grid gap-2">
          <UButton
            v-if="loggedIn"
            :to="home"
            :label="t('nav.open')"
            block
          />
          <template v-else>
            <UButton
              to="/onboarding"
              :label="t('nav.register')"
              block
            />
            <UButton
              to="/login"
              :label="t('nav.login')"
              color="neutral"
              variant="subtle"
              block
            />
          </template>
        </div>
      </template>
    </UHeader>

    <UMain>
      <slot />
    </UMain>

    <!-- The footer is the sidebar's indigo violet: white is 7.2:1 on it, its 85% links 5.6:1. -->
    <UFooter
      class="bg-side text-white dark:bg-side-dark"
      :ui="{ top: 'py-12 lg:py-16 border-b border-white/15', bottom: 'py-6' }"
    >
      <template #top>
        <UContainer>
          <div class="grid gap-10 lg:grid-cols-[1fr_2fr]">
            <div class="space-y-3">
              <AppLogo on-brand />
              <p class="max-w-xs text-sm text-white/85">
                {{ t('foot.tagline') }}
              </p>
            </div>
            <UFooterColumns
              :columns="columns"
              :ui="{ label: 'text-white', link: 'text-white/85 hover:text-white' }"
            />
          </div>
        </UContainer>
      </template>
      <template #left>
        <p class="text-sm text-white/85">
          © {{ year }} Mathmee. {{ t('foot.rights') }}
        </p>
      </template>
      <template #right>
        <UButton
          icon="i-simple-icons-telegram"
          color="neutral"
          variant="ghost"
          class="text-white hover:bg-white/10"
          to="https://t.me/"
          target="_blank"
          aria-label="Telegram"
        />
        <UButton
          icon="i-simple-icons-instagram"
          color="neutral"
          variant="ghost"
          class="text-white hover:bg-white/10"
          to="https://instagram.com/"
          target="_blank"
          aria-label="Instagram"
        />
      </template>
    </UFooter>
  </div>
</template>
