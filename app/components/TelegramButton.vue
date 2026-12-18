<script setup lang="ts">
/**
 * "Continue with Telegram" with Telegram's login widget (oauth.telegram.org/js/telegram-login.js):
 * its `.tg-auth-button` opens a Telegram popup, which hands back a signed ID token. The page posts
 * it, with the nonce the server issued, to /api/auth/telegram/widget. When the widget is not set up
 * or its script cannot load, but the redirect flow is set up, this is a plain link to
 * /api/auth/telegram. Hidden while Telegram
 * sign-in is off.
 */
const props = withDefaults(defineProps<{
  next?: string
  link?: boolean
  label?: string
  size?: 'md' | 'lg' | 'xl'
  block?: boolean
  /** Onboarding answers for a new account, read when the student confirms in Telegram. */
  answers?: () => Record<string, unknown>
}>(), { size: 'lg', block: true })
const emit = defineEmits<{ go: [] }>()
const { t, locale } = useI18n()
const { fetch: refreshSession } = useUserSession()
const toast = useToast()
const { data } = useFetch<{ telegram: boolean, telegramWidget: { clientId: string, phone: boolean } | null }>('/api/auth/providers', { key: 'auth-providers', default: () => ({ telegram: false, telegramWidget: null }) })

/* The redirect flow (fallback). */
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

/* The login widget. */
interface TgResult { id_token?: string, error?: string }
interface TgLogin {
  init: (o: { client_id: number, scope: string[], lang?: string, nonce?: string }, cb: (r: TgResult) => void) => void
}
const SCRIPT = 'https://oauth.telegram.org/js/telegram-login.js?6'
const ready = ref(false)
const failed = ref(false)

function loadScript(): Promise<TgLogin> {
  const w = window as unknown as { Telegram?: { Login?: TgLogin } }
  if (w.Telegram?.Login) return Promise.resolve(w.Telegram.Login)
  return new Promise((resolve, reject) => {
    let s = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT}"]`)
    if (!s) {
      s = document.createElement('script')
      s.src = SCRIPT
      s.async = true
      document.head.appendChild(s)
    }
    s.addEventListener('load', () => (w.Telegram?.Login ? resolve(w.Telegram.Login) : reject(new Error('no Telegram.Login'))))
    s.addEventListener('error', () => reject(new Error('blocked')))
  })
}

/** Gets a fresh nonce and arms the widget; called again after every attempt (a nonce is used once). */
async function arm() {
  const w = data.value?.telegramWidget
  if (!w || !import.meta.client) return
  ready.value = false
  try {
    const [login, { nonce }] = await Promise.all([loadScript(), $fetch<{ nonce: string }>('/api/auth/telegram/nonce')])
    const scope = ['profile', 'write', ...(w.phone && !props.link ? ['phone'] : [])]
    login.init({ client_id: Number(w.clientId), scope, lang: locale.value, nonce }, onResult)
    failed.value = false
    ready.value = true
  } catch {
    failed.value = true
  }
}

async function onResult(r: TgResult) {
  if (!r.id_token) {
    if (r.error && r.error !== 'popup_closed') toast.add({ title: t('auth.tg.failed'), color: 'error', icon: 'i-lucide-circle-alert' })
    return arm()
  }
  going.value = true
  try {
    const res = await $fetch<{ to: string }>('/api/auth/telegram/widget', {
      method: 'POST',
      body: { idToken: r.id_token, mode: props.link ? 'link' : 'login', next: props.next, onb: props.answers?.() }
    })
    await refreshSession()
    await refreshNuxtData('me')
    await navigateTo(res.to)
  } catch (e) {
    const code = (e as { data?: { statusMessage?: string } }).data?.statusMessage ?? 'failed'
    toast.add({ title: t(`auth.tg.${['off', 'taken', 'expired'].includes(code) ? code : 'failed'}`), color: 'error', icon: 'i-lucide-circle-alert' })
    arm()
  } finally {
    going.value = false
  }
}

onMounted(arm)
watch([() => data.value?.telegramWidget?.clientId, locale], arm)
</script>

<template>
  <div
    v-if="data?.telegramWidget && !(failed && data.telegram)"
    class="flex flex-col items-center gap-2"
    :class="block ? 'w-full' : ''"
    data-testid="telegram-widget"
  >
    <button
      v-if="ready"
      type="button"
      class="tg-auth-button"
      :style="block ? { width: '100%', justifyContent: 'center' } : undefined"
      :disabled="going"
      data-testid="telegram-login"
    >
      {{ label ?? t('auth.telegram') }}
    </button>
    <USkeleton
      v-else-if="!failed"
      class="h-11 rounded-xl"
      :class="block ? 'w-full' : 'w-60'"
    />
    <p
      v-else
      class="text-center text-sm text-muted"
    >
      {{ t('auth.tg.widgetBlocked') }}
    </p>
  </div>
  <UButton
    v-else-if="data?.telegram"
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
