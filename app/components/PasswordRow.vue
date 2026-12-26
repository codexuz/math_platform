<script setup lang="ts">
/**
 * The profile's password: iPhones sign in to the app with it. A forgotten one is replaced with a
 * code from the Telegram bot instead of the old password.
 */
const props = defineProps<{ phone: string, has: boolean, /** The bot can send codes. */ codes: boolean }>()
const emit = defineEmits<{ saved: [] }>()
const { t } = useI18n()
const toast = useToast()

const open = ref(false)
const way = ref<'current' | 'code'>('current')
const current = ref('')
const code = ref('')
const password = ref('')
const shown = ref(false)
const link = ref<string | null>(null)
const sent = ref(false)
const busy = ref(false)
const error = ref<{ at: 'proof' | 'password', text: string } | null>(null)
watch(open, () => {
  way.value = 'current'
  current.value = code.value = password.value = ''
  shown.value = false
  error.value = null
})
watch([current, code, password], () => { error.value = null })

function failed(e: unknown) {
  const c = (e as { statusMessage?: string, data?: { statusMessage?: string } }).data?.statusMessage ?? ''
  const text = t(`err.${c}`)
  error.value = { at: c.startsWith('password_') ? 'password' : 'proof', text: text === `err.${c}` ? t('err.generic') : text }
}
async function askCode() {
  busy.value = true
  try {
    const r = await $fetch<{ sent: boolean, link: string | null }>('/api/auth/otp/start', { method: 'POST', body: { phone: props.phone } })
    sent.value = r.sent
    link.value = r.link
    way.value = 'code'
  } catch (e) {
    failed(e)
  } finally {
    busy.value = false
  }
}
async function save() {
  const proof = way.value === 'code' ? code.value.trim() : current.value
  if (props.has && !proof) {
    error.value = { at: 'proof', text: t(way.value === 'code' ? 'err.bad_code' : 'err.password_empty') }
    return
  }
  const problem = passwordProblem(password.value, props.phone)
  if (problem) {
    error.value = { at: 'password', text: t(`err.password_${problem}`) }
    return
  }
  busy.value = true
  try {
    await $fetch('/api/me/password', { method: 'PUT', body: { password: password.value, ...(props.has ? { [way.value]: proof } : {}) } })
    open.value = false
    toast.add({ title: t('pw.saved'), color: 'success', icon: 'i-lucide-check' })
    emit('saved')
  } catch (e) {
    failed(e)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div
    class="flex min-h-14 flex-wrap items-center gap-3 px-4 py-2"
    data-testid="password-card"
  >
    <UIcon
      name="i-lucide-key-round"
      class="size-6 text-primary"
    />
    <div class="min-w-0 flex-1">
      <p class="font-bold text-highlighted">
        {{ t('pw.password') }}
      </p>
      <p class="text-sm text-muted">
        {{ t('pw.row') }}
      </p>
    </div>
    <UButton
      :label="t(has ? 'pw.change' : 'pw.set')"
      color="neutral"
      variant="outline"
      data-testid="password-open"
      @click="open = true"
    />
    <BottomSheet
      v-model:open="open"
      :title="t(has ? 'pw.changeTitle' : 'pw.setTitle')"
    >
      <p class="text-muted">
        {{ t('pw.what') }}
      </p>
      <form
        class="space-y-4"
        novalidate
        @submit.prevent="save"
      >
        <input
          type="text"
          name="username"
          autocomplete="username"
          :value="phone"
          class="hidden"
          readonly
          tabindex="-1"
        >
        <UFormField
          v-if="has && way === 'current'"
          :label="t('pw.current')"
          :error="error?.at === 'proof' ? error.text : undefined"
        >
          <UInput
            v-model="current"
            :type="shown ? 'text' : 'password'"
            autocomplete="current-password"
            size="xl"
            class="w-full"
            data-testid="password-current"
          />
          <UButton
            v-if="codes"
            :label="t('pw.byCode')"
            variant="link"
            class="min-h-11 px-0"
            :loading="busy && !password"
            data-testid="password-forgot"
            @click="askCode"
          />
        </UFormField>
        <template v-else-if="has">
          <p class="text-sm text-toned">
            {{ t(sent ? 'otp.sent' : 'pw.shareForCode') }}
          </p>
          <UButton
            v-if="link"
            :to="link"
            target="_blank"
            :label="t('otp.openBot')"
            icon="i-simple-icons-telegram"
            color="neutral"
            variant="outline"
            size="lg"
            block
          />
          <UFormField
            :label="t('otp.code')"
            :error="error?.at === 'proof' ? error.text : undefined"
          >
            <UInput
              v-model="code"
              inputmode="numeric"
              autocomplete="one-time-code"
              maxlength="6"
              size="xl"
              class="w-full"
              data-testid="password-code"
            />
          </UFormField>
        </template>
        <UFormField
          :label="t('pw.new')"
          :help="t('pw.rule')"
          :error="error?.at === 'password' ? error.text : undefined"
        >
          <UInput
            v-model="password"
            :type="shown ? 'text' : 'password'"
            autocomplete="new-password"
            size="xl"
            class="w-full"
            :ui="{ trailing: 'pe-1.5' }"
            data-testid="password-new"
          >
            <template #trailing>
              <UButton
                :icon="shown ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                color="neutral"
                variant="ghost"
                class="size-11 justify-center"
                :aria-label="t(shown ? 'pw.hide' : 'pw.show')"
                :aria-pressed="shown"
                @click="shown = !shown"
              />
            </template>
          </UInput>
        </UFormField>
        <p
          v-if="!has && error?.at === 'proof'"
          class="text-sm text-error"
          role="alert"
        >
          {{ error.text }}
        </p>
        <UButton
          type="submit"
          :label="t('g.profile.save')"
          size="xl"
          block
          :loading="busy"
          data-testid="password-save"
        />
      </form>
    </BottomSheet>
  </div>
</template>
