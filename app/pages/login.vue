<script setup lang="ts">
import { z } from 'zod'
import type { AuthFormField, FormSubmitEvent } from '@nuxt/ui'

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

const loading = ref(false)
async function onSubmit(e: FormSubmitEvent<Schema>) {
  loading.value = true
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: e.data })
    await refreshSession()
    await refreshNuxtData('me')
    const next = typeof route.query.next === 'string' && route.query.next.startsWith('/') ? route.query.next : '/app'
    await navigateTo(next)
  } catch (err) {
    showError(err)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UPageCard class="w-full max-w-md">
    <UAuthForm
      :title="t('auth.loginTitle')"
      :description="t('auth.loginDesc')"
      icon="i-lucide-log-in"
      :fields="fields"
      :schema="schema"
      :loading="loading"
      :submit="{ label: t('nav.login'), block: true, size: 'lg' }"
      @submit="onSubmit"
    >
      <template #footer>
        {{ t('auth.noAccount') }}
        <ULink
          to="/onboarding"
          class="font-medium text-primary"
        >
          {{ t('nav.start') }}
        </ULink>
      </template>
    </UAuthForm>
  </UPageCard>
</template>
