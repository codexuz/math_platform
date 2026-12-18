<script setup lang="ts">
import { z } from 'zod'
import type { AuthFormField, ButtonProps, FormSubmitEvent } from '@nuxt/ui'

definePageMeta({ layout: 'auth' })
const { t } = useI18n()
const route = useRoute()
const { fetch: refreshSession } = useUserSession()
const showError = useApiError()
useSeoMeta({ title: () => t('auth.loginTitle'), robots: 'noindex' })

const fields = computed<AuthFormField[]>(() => [
  { name: 'phone', type: 'tel', label: t('auth.phone'), placeholder: '+998 90 123 45 67', autocomplete: 'tel', required: true },
  { name: 'password', type: 'password', label: t('auth.password'), autocomplete: 'current-password', required: true }
])
const schema = computed(() => z.object({
  phone: z.string().trim().min(9, t('auth.phoneInvalid')),
  password: z.string().min(6, t('auth.passwordShort'))
}))
type Schema = z.output<typeof schema.value>

const next = computed(() => (typeof route.query.next === 'string' && route.query.next.startsWith('/') && !route.query.next.startsWith('//') ? route.query.next : '/app'))

/** Telegram sign-in, when the admin has switched it on. */
const { data: providers } = await useFetch<{ telegram: boolean }>('/api/auth/providers', { key: 'auth-providers', default: () => ({ telegram: false }) })
const tgGoing = ref(false)
const providerButtons = computed<ButtonProps[]>(() => providers.value?.telegram
  ? [{
      'label': t('auth.telegram'),
      'icon': 'i-simple-icons-telegram',
      'size': 'xl',
      'color': 'primary',
      'variant': 'solid',
      'loading': tgGoing.value,
      'class': 'justify-center bg-[#1877B8] text-white hover:bg-[#14679F] active:bg-[#14679F]',
      'data-testid': 'telegram-login',
      'onClick': () => {
        tgGoing.value = true
        window.location.assign(`/api/auth/telegram?next=${encodeURIComponent(next.value)}`)
      }
    }]
  : [])
const TG_ERRORS = ['cancelled', 'expired', 'failed', 'off', 'taken']
const tgError = computed(() => (typeof route.query.tg === 'string' && TG_ERRORS.includes(route.query.tg) ? t(`auth.tg.${route.query.tg}`) : null))

const loading = ref(false)
async function onSubmit(e: FormSubmitEvent<Schema>) {
  loading.value = true
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: e.data })
    await refreshSession()
    await refreshNuxtData('me')
    await navigateTo(next.value)
  } catch (err) {
    showError(err)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="w-full max-w-md">
    <UAuthForm
      :title="t('auth.loginTitle')"
      :description="t('auth.loginDesc')"
      :fields="fields"
      :providers="providerButtons"
      :separator="t('auth.or')"
      :schema="schema"
      :loading="loading"
      :submit="{ label: t('nav.login'), block: true, size: 'xl' }"
      :ui="{
        header: 'flex flex-col items-start text-start',
        leading: 'mb-4',
        title: 'text-3xl font-semibold tracking-tight',
        description: 'mt-2',
        footer: 'mt-4 text-start text-base'
      }"
      @submit="onSubmit"
    >
      <template #leading>
        <span class="grid size-20 place-items-center rounded-3xl bg-primary-50 ring-1 ring-primary-100 dark:bg-primary-950/40 dark:ring-primary-900/60">
          <img
            src="/img/game/mascot-wave.webp"
            alt=""
            width="96"
            height="96"
            class="size-16"
          >
        </span>
      </template>
      <template
        v-if="tgError"
        #validation
      >
        <UAlert
          :title="tgError"
          color="error"
          variant="soft"
          icon="i-lucide-circle-alert"
          data-testid="tg-error"
        />
      </template>
      <template #footer>
        {{ t('auth.noAccount') }}
        <ULink
          to="/onboarding"
          class="font-semibold text-primary hover:underline"
        >
          {{ t('nav.start') }}
        </ULink>
      </template>
    </UAuthForm>
  </div>
</template>
