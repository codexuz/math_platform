<script setup lang="ts">
/**
 * Phone number + a one-time code from the Telegram bot. Step one asks for the number: when the bot
 * already knows it, the code is in Telegram now; otherwise the student opens the bot, presses Start
 * and shares the number, and the bot answers with the code. Step two takes the 6 digits (sent as
 * soon as all six are in). `login` signs in; `add` adds the number to the signed-in account.
 */
const props = withDefaults(defineProps<{ mode?: 'login' | 'add', next?: string }>(), { mode: 'login' })
const emit = defineEmits<{ done: [to: string] }>()
const { t } = useI18n()
const showError = useApiError()

const phone = ref('')
const step = defineModel<'phone' | 'code'>('step', { default: 'phone' })
const sent = ref(false)
const link = ref<string | null>(null)
const code = ref<string[]>([])
/** Digits only (codes may start with 0, so the PIN is text). */
const digits = computed(() => code.value.join('').replace(/\D/g, ''))
const busy = ref(false)
const wrong = ref(false)
const valid = computed(() => !!normalizePhone(phone.value))
/** Shown once an unfinished number was sent, until it is whole. */
const short = ref(false)
watch(valid, (v) => { if (v) short.value = false })

/** Groups the digits as they are typed; while the caret is inside the number it is left as it is. */
function type(e: Event) {
  const el = e.target as HTMLInputElement
  const end = el.selectionStart === el.value.length
  phone.value = end ? groupPhone(el.value) : el.value
  if (end) el.value = phone.value
}

/** Resending waits a minute. */
const wait = ref(0)
let timer: ReturnType<typeof setInterval> | undefined
function countdown() {
  wait.value = 60
  clearInterval(timer)
  timer = setInterval(() => { if (--wait.value <= 0) clearInterval(timer) }, 1000)
}
onBeforeUnmount(() => clearInterval(timer))

async function requestCode() {
  if (busy.value) return
  short.value = !valid.value
  if (short.value) return
  phone.value = groupPhone(phone.value)
  busy.value = true
  try {
    const r = await $fetch<{ sent: boolean, link: string | null }>('/api/auth/otp/start', { method: 'POST', body: { phone: phone.value } })
    sent.value = r.sent
    link.value = r.link
    step.value = 'code'
    code.value = []
    wrong.value = false
    countdown()
  } catch (e) {
    showError(e)
  } finally {
    busy.value = false
  }
}

async function verify() {
  if (digits.value.length !== 6 || busy.value) return
  busy.value = true
  wrong.value = false
  try {
    if (props.mode === 'add') {
      await $fetch('/api/me/phone', { method: 'POST', body: { phone: phone.value, code: digits.value } })
      emit('done', '')
    } else {
      const r = await $fetch<{ to: string }>('/api/auth/otp/verify', { method: 'POST', body: { phone: phone.value, code: digits.value, next: props.next } })
      emit('done', r.to)
    }
  } catch (e) {
    if ((e as { statusCode?: number }).statusCode === 401) {
      wrong.value = true
      code.value = []
    } else {
      showError(e)
    }
  } finally {
    busy.value = false
  }
}
watch(digits, (d) => { if (d.length === 6) verify() })
</script>

<template>
  <form
    v-if="step === 'phone'"
    class="space-y-4"
    novalidate
    @submit.prevent="requestCode"
  >
    <UFormField
      :label="t('auth.phone')"
      :help="mode === 'add' ? t('otp.phoneHelp') : undefined"
      :error="short ? t('otp.bad') : undefined"
    >
      <UInput
        :model-value="phone"
        type="tel"
        inputmode="tel"
        autocomplete="tel"
        placeholder="90 123 45 67"
        size="xl"
        class="w-full"
        :ui="{ base: 'h-13 ps-26 font-medium tabular', leading: 'ps-4' }"
        data-testid="otp-phone"
        @input="type"
        @blur="phone = groupPhone(phone)"
      >
        <template #leading>
          <span class="flex items-center gap-2 text-base font-medium text-toned">
            <FlagIcon code="uz" />
            +998
          </span>
        </template>
      </UInput>
    </UFormField>
    <UButton
      type="submit"
      :label="t('otp.getCode')"
      size="xl"
      block
      class="min-h-13"
      :loading="busy"
      data-testid="otp-get"
    />
  </form>

  <div
    v-else
    class="space-y-5"
  >
    <p class="flex flex-wrap items-center gap-x-2 text-muted">
      <span
        class="font-medium text-highlighted tabular"
        data-testid="otp-number"
      >+998 {{ phone }}</span>
      <UButton
        :label="t('otp.change')"
        variant="link"
        class="min-h-11 px-1"
        data-testid="otp-change"
        @click="step = 'phone'"
      />
    </p>
    <div
      v-if="sent"
      class="space-y-3"
    >
      <div
        class="flex items-start gap-3 rounded-xl bg-success/10 p-3 text-sm text-success-700 dark:text-success-300"
        data-testid="otp-sent"
      >
        <UIcon
          name="i-simple-icons-telegram"
          class="mt-0.5 size-5 shrink-0"
        />
        <p>{{ t('otp.sent') }}</p>
      </div>
      <UButton
        v-if="link"
        :to="link"
        target="_blank"
        :label="t('otp.openBot')"
        icon="i-simple-icons-telegram"
        size="lg"
        block
        data-testid="otp-open-bot"
      />
    </div>
    <div
      v-else
      class="space-y-3 rounded-xl border border-default p-4"
      data-testid="otp-bot"
    >
      <ol class="space-y-2 text-sm text-toned">
        <li
          v-for="(s, i) in [t('otp.step1'), t('otp.step2'), t('otp.step3')]"
          :key="i"
          class="flex gap-2.5"
        >
          <span class="grid size-5 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">{{ i + 1 }}</span>
          {{ s }}
        </li>
      </ol>
      <UButton
        v-if="link"
        :to="link"
        target="_blank"
        :label="t('otp.openBot')"
        icon="i-simple-icons-telegram"
        size="lg"
        block
        data-testid="otp-open-bot"
      />
    </div>

    <UFormField
      :label="t('otp.code')"
      :error="wrong ? t('otp.wrong') : undefined"
    >
      <UPinInput
        v-model="code"
        :length="6"
        otp
        size="xl"
        :disabled="busy"
        autofocus
        class="w-full justify-between"
        :ui="{ base: 'size-12 text-xl font-semibold sm:size-14' }"
        data-testid="otp-code"
      />
    </UFormField>

    <UButton
      :label="wait > 0 ? t('otp.resendIn', { s: wait }) : t('otp.resend')"
      color="neutral"
      variant="link"
      class="-ms-3.5 min-h-11 tabular"
      :disabled="wait > 0"
      :loading="busy && !code.length"
      data-testid="otp-resend"
      @click="requestCode"
    />
  </div>
</template>
