<script setup lang="ts">
/** Time left to the exam. Days come from the server; hours and minutes tick in the browser. */
const props = defineProps<{ date: string | null, examName: string }>()
const { t } = useI18n()
const now = ref<number | null>(null)
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => { now.value = Date.now(); timer = setInterval(() => { now.value = Date.now() }, 30000) })
onBeforeUnmount(() => clearInterval(timer))

// The exam starts at 09:00 Tashkent time (UTC+5).
const end = computed(() => props.date ? Date.parse(`${props.date}T09:00:00+05:00`) : null)
const left = computed(() => {
  if (!end.value) return null
  const ms = Math.max(0, end.value - (now.value ?? Date.parse(`${new Date().toISOString().slice(0, 10)}T09:00:00+05:00`)))
  return { d: Math.floor(ms / 86400000), h: Math.floor(ms / 3600000) % 24, m: Math.floor(ms / 60000) % 60 }
})
const pad = (n: number) => String(n).padStart(2, '0')
// dd.mm.yyyy, as dates are written in Uzbekistan (and the same on the server and in every browser).
const when = computed(() => props.date ? props.date.split('-').reverse().join('.') : '')
</script>

<template>
  <div class="relative overflow-hidden rounded-3xl bg-dodger-600 p-5 text-white">
    <div
      class="pointer-events-none absolute -right-8 -top-10 size-40 rounded-full bg-dodger-400/40 blur-2xl"
      aria-hidden="true"
    />
    <p class="relative text-sm font-bold text-white/85">
      {{ t('app.countdown', { exam: examName }) }}
    </p>
    <div
      v-if="left"
      class="relative mt-3 grid grid-cols-3 gap-2 text-center"
    >
      <div
        v-for="(v, k) in { days: left.d, hours: left.h, mins: left.m }"
        :key="k"
        class="rounded-2xl bg-white/15 py-2.5"
      >
        <p class="tabular text-3xl font-black leading-none">
          <ClientOnly
            v-if="k !== 'days'"
            :fallback="'--'"
          >
            {{ pad(v) }}
          </ClientOnly>
          <template v-else>
            {{ v }}
          </template>
        </p>
        <p class="mt-1 text-xs font-semibold text-white/80">
          {{ t(`app.${k}`) }}
        </p>
      </div>
    </div>
    <p
      v-if="left"
      class="relative mt-4 flex items-center gap-2 text-sm font-semibold text-white/85"
    >
      <UIcon
        name="i-lucide-calendar"
        class="size-4"
      />{{ when }}
      <NuxtLink
        to="/onboarding"
        class="ml-auto rounded-lg p-1 hover:bg-white/15"
        :aria-label="t('app.setDate')"
      >
        <UIcon
          name="i-lucide-pencil"
          class="size-4"
        />
      </NuxtLink>
    </p>
    <NuxtLink
      v-else
      to="/onboarding"
      class="relative mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-extrabold text-dodger-700"
    >
      <UIcon
        name="i-lucide-calendar-plus"
        class="size-4"
      />{{ t('app.setDate') }}
    </NuxtLink>
  </div>
</template>
