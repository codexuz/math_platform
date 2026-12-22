<script setup lang="ts">
/**
 * The one way in, for new and returning learners alike: a phone number and a code from the Telegram
 * bot, or Telegram's own sign-in. A first sign-in makes the account, and onboarding follows.
 */
const { t } = useI18n()
const route = useRoute()
const { fetch: refreshSession } = useUserSession()

const next = computed(() => nextPage(route.query.next))
const step = ref<'phone' | 'code'>('phone')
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
  <div class="w-full max-w-100">
    <h1
      class="text-3xl font-semibold tracking-tight text-balance text-highlighted"
      data-testid="login-title"
    >
      {{ step === 'code' ? t('auth.codeTitle') : t('auth.title') }}
    </h1>
    <p
      v-if="step === 'phone' && providers?.phone"
      class="mt-2 text-pretty text-muted"
    >
      {{ t('auth.desc') }}
    </p>

    <UAlert
      v-if="tgError && step === 'phone'"
      :title="tgError"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      class="mt-6"
      data-testid="tg-error"
    />

    <div :class="step === 'code' ? 'mt-2' : 'mt-8'">
      <PhoneCode
        v-if="providers?.phone"
        v-model:step="step"
        :next="next"
        @done="signedIn"
      />
      <template v-if="step === 'phone'">
        <USeparator
          v-if="providers?.phone && hasTelegram"
          :label="t('auth.or')"
          class="my-6"
        />
        <TelegramButton
          v-if="hasTelegram"
          :next="next"
          :quiet="providers?.phone"
          size="xl"
        />
      </template>
      <UAlert
        v-if="!providers?.phone && !hasTelegram"
        :title="t('auth.noSignIn')"
        color="warning"
        variant="soft"
        icon="i-lucide-plug-zap"
        data-testid="no-sign-in"
      />
    </div>
  </div>
</template>
