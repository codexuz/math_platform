<script setup lang="ts">
/**
 * "Continue with Telegram": a plain link to /api/auth/telegram, which sends the browser to
 * Telegram (OpenID Connect). Hidden while Telegram sign-in is off in the admin.
 */
const props = withDefaults(defineProps<{ next?: string, link?: boolean, label?: string, size?: 'md' | 'lg' | 'xl', block?: boolean }>(), { size: 'lg', block: true })
const emit = defineEmits<{ go: [] }>()
const { t } = useI18n()
const { data } = useFetch<{ telegram: boolean }>('/api/auth/providers', { key: 'auth-providers', default: () => ({ telegram: false }) })
const href = computed(() => {
  const q = new URLSearchParams()
  if (props.next) q.set('next', props.next)
  if (props.link) q.set('link', '1')
  const s = q.toString()
  return `/api/auth/telegram${s ? `?${s}` : ''}`
})
const going = ref(false)
function go() {
  emit('go')
  going.value = true
  window.location.assign(href.value)
}
</script>

<template>
  <UButton
    v-if="data?.telegram"
    :label="label ?? t('auth.telegram')"
    icon="i-simple-icons-telegram"
    :size="size"
    color="primary"
    variant="solid"
    :block="block"
    :loading="going"
    class="justify-center bg-[#1877B8] text-white hover:bg-[#14679F] active:bg-[#14679F] focus-visible:outline-[#1877B8] disabled:bg-[#1877B8] aria-disabled:bg-[#1877B8]"
    data-testid="telegram-login"
    @click="go"
  />
</template>
