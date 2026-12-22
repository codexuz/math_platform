<script setup lang="ts">
/**
 * The one way in: a phone number and a code from the Telegram bot, or Telegram's own sign-in.
 * There is no separate sign-up — a first sign-in makes the account, and onboarding follows.
 */
definePageMeta({ layout: 'auth' })
const { t } = useI18n()
const route = useRoute()
const { fetch: refreshSession, loggedIn, user } = useUserSession()
useSeoMeta({ title: () => t('auth.loginTitle'), robots: 'noindex' })

const next = computed(() => (typeof route.query.next === 'string' && route.query.next.startsWith('/') && !route.query.next.startsWith('//') ? route.query.next : '/app'))
if (loggedIn.value) await navigateTo(user.value?.onboarded === false ? '/onboarding' : next.value, { replace: true })

const { data: providers } = await useAuthProviders()
const hasTelegram = computed(() => !!(providers.value?.telegram || providers.value?.telegramWidget))
const TG_ERRORS = ['cancelled', 'expired', 'failed', 'off', 'taken']
const tgError = computed(() => (typeof route.query.tg === 'string' && TG_ERRORS.includes(route.query.tg) ? t(`auth.tg.${route.query.tg}`) : null))

async function signedIn(to: string) {
  await refreshSession()
  await refreshNuxtData('me')
  await navigateTo(to)
}
</script>

<template>
  <div class="w-full max-w-md">
    <span class="mb-4 grid size-20 place-items-center rounded-3xl bg-primary-50 ring-1 ring-primary-100 dark:bg-primary-950/40 dark:ring-primary-900/60">
      <img
        src="/img/game/mascot-wave.webp"
        alt=""
        width="96"
        height="96"
        class="size-16"
      >
    </span>
    <h1 class="text-3xl font-semibold tracking-tight text-highlighted">
      {{ t('auth.loginTitle') }}
    </h1>
    <p class="mt-2 text-muted">
      {{ t('auth.loginDesc') }}
    </p>

    <UAlert
      v-if="tgError"
      :title="tgError"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      class="mt-6"
      data-testid="tg-error"
    />

    <div class="mt-8 space-y-6">
      <PhoneCode
        v-if="providers?.phone"
        :next="next"
        @done="signedIn"
      />
      <USeparator
        v-if="providers?.phone && hasTelegram"
        :label="t('auth.or')"
      />
      <TelegramButton
        v-if="hasTelegram"
        :next="next"
        size="xl"
      />
      <UAlert
        v-if="!providers?.phone && !hasTelegram"
        :title="t('auth.noSignIn')"
        color="warning"
        variant="soft"
        icon="i-lucide-plug-zap"
        data-testid="no-sign-in"
      />
    </div>

    <p class="mt-8 text-sm text-muted">
      {{ t('auth.firstTime') }}
    </p>
    <p class="mt-3 text-sm text-muted">
      <NuxtLink
        to="/privacy"
        class="underline underline-offset-2 hover:text-highlighted"
        data-testid="privacy"
      >{{ t('priv.title') }}</NuxtLink>
    </p>
  </div>
</template>
