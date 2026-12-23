<script setup lang="ts">
/**
 * What stands before the parents' page: its PIN, checked by the server, or a sum while there is no PIN.
 * A parent who forgot the PIN signs in again, and the page opens without it for a while.
 */
const props = defineProps<{ /** The account has a PIN. */ pin: boolean }>()
const emit = defineEmits<{ pass: [] }>()
const { t, te } = useI18n()

const answer = ref('')
const problem = ref('')
const sum = ref<[number, number]>([7, 13])
const newSum = () => { sum.value = [6 + Math.floor(Math.random() * 4), 12 + Math.floor(Math.random() * 8)] }
onMounted(newSum)

const busy = ref(false)
async function check() {
  if (busy.value) return
  if (!props.pin) {
    if (Number(answer.value) === sum.value[0] * sum.value[1]) return emit('pass')
    problem.value = t('g.family.gateNo')
    answer.value = ''
    return newSum()
  }
  busy.value = true
  try {
    await $fetch('/api/family/unlock', { method: 'POST', body: { pin: answer.value } })
    emit('pass')
  } catch (e) {
    const code = (e as { data?: { statusMessage?: string } }).data?.statusMessage
    problem.value = code && te(`err.${code}`) ? t(`err.${code}`) : t('err.generic')
    answer.value = ''
  } finally {
    busy.value = false
  }
}

const forgot = ref(false)
const leaving = ref(false)
</script>

<template>
  <form
    class="mx-auto flex max-w-sm flex-col items-center gap-4 text-center"
    @submit.prevent="check"
  >
    <img
      src="/img/mascot-think.webp"
      alt=""
      class="size-30 object-contain"
    >
    <h1 class="text-xl font-extrabold text-highlighted">
      {{ t(pin ? 'g.family.pinAsk' : 'g.family.gate') }}
    </h1>
    <p class="text-muted">
      {{ t(pin ? 'g.family.pinSub' : 'g.family.gateSub') }}
    </p>
    <p
      v-if="!pin"
      class="text-4xl font-extrabold text-highlighted tabular"
      data-testid="gate-sum"
    >
      {{ sum[0] }} × {{ sum[1] }}
    </p>
    <UInput
      :model-value="answer"
      :type="pin ? 'password' : 'text'"
      inputmode="numeric"
      maxlength="4"
      size="xl"
      autofocus
      :autocomplete="pin ? 'one-time-code' : 'off'"
      class="w-full"
      :ui="{ base: pin ? 'text-center text-2xl tracking-[0.5em]' : 'text-center' }"
      :aria-label="pin ? t('g.family.pinAsk') : `${sum[0]} × ${sum[1]}`"
      :data-testid="pin ? 'pin' : 'gate'"
      @update:model-value="x => { answer = String(x).replace(/\D/g, ''); problem = '' }"
    />
    <p
      v-if="problem"
      class="text-error"
      role="alert"
    >
      {{ problem }}
    </p>
    <UButton
      type="submit"
      :label="t('g.family.ok')"
      size="xl"
      block
      :loading="busy"
      :disabled="pin ? answer.length !== 4 : !answer"
      :data-testid="pin ? 'pin-go' : 'gate-go'"
    />
    <template v-if="pin">
      <UButton
        v-if="!forgot"
        :label="t('g.family.pinForgot')"
        variant="link"
        color="neutral"
        data-testid="pin-forgot"
        @click="forgot = true"
      />
      <template v-else>
        <p class="text-pretty text-toned">
          {{ t('g.family.pinHow') }}
        </p>
        <UButton
          :label="t('g.profile.logout')"
          icon="i-lucide-log-out"
          color="neutral"
          variant="outline"
          size="xl"
          block
          data-testid="pin-logout"
          @click="leaving = true"
        />
      </template>
    </template>
    <LogoutSheet v-model:open="leaving" />
  </form>
</template>
