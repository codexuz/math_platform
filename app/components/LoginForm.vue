<script setup lang="ts">
/**
 * The one way in, for new and returning learners alike: a phone number and a code from the Telegram
 * bot, Telegram's own sign-in, or Google. A first sign-in makes the account, and onboarding follows.
 */
const { t } = useI18n()
const route = useRoute()
const { fetch: refreshSession } = useUserSession()

const next = computed(() => nextPage(route.query.next))
const step = ref<'phone' | 'code'>('phone')
const { data: providers } = await useAuthProviders()
const hasTelegram = computed(() => !!(providers.value?.telegram || providers.value?.telegramWidget))
const error = computed(() => {
  const problem = signInProblem(route.query)
  return problem && t(problem)
})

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
      v-if="error && step === 'phone'"
      :title="error"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      class="mt-6"
      data-testid="sign-in-error"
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
          v-if="providers?.phone && (hasTelegram || providers.google)"
          :label="t('auth.or')"
          class="my-6"
        />
        <div class="space-y-3">
          <TelegramButton
            v-if="hasTelegram"
            :next="next"
            :quiet="providers?.phone"
            size="xl"
          />
          <GoogleButton
            v-if="providers?.google"
            :next="next"
            size="xl"
          />
        </div>
      </template>
      <UAlert
        v-if="!providers?.phone && !hasTelegram && !providers?.google"
        :title="t('auth.noSignIn')"
        color="warning"
        variant="soft"
        icon="i-lucide-plug-zap"
        data-testid="no-sign-in"
      />
    </div>
  </div>
</template>
