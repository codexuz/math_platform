<script setup lang="ts">
/**
 * The voices that read words and sentences aloud: the services' keys, the voice of each language, and
 * what is recorded. Recordings are kept, so each text is read once and learners always hear the same.
 */
interface KeyState { hasKey: boolean, hint: string | null, readable: boolean | null }
interface SpeechState {
  ready: Record<SpeechService, boolean>
  easyvoice: KeyState
  speechify: KeyState
  languages: { lang: TaughtLang, chosen: VoiceRef | null, voice: VoiceRef | null, total: number, recorded: number, other: number, example: string }[]
  job: number | null
}
const { data, refresh } = await useFetch<SpeechState>('/api/admin/speech')
const { ok, fail } = useAdminToast()
const attempt = useTry()
const SERVICES = [
  { id: 'easyvoice', about: 'English, Arabic and Indonesian for free, 5,000 letters a day. Seven more languages on its paid plan.', help: 'From easyvoice.ae → API keys.' },
  { id: 'speechify', about: 'Native voices for 48 languages, German, Chinese and Russian among them.', help: 'From platform.speechify.ai → API keys.' }
] as const
const keys = reactive({ easyvoice: { apiKey: '', clearKey: false }, speechify: { apiKey: '', clearKey: false } })
const typed = computed(() => SERVICES.some(s => keys[s.id].apiKey || keys[s.id].clearKey))
const saving = ref(false)
async function save(body: Record<string, unknown>, done: string) {
  saving.value = true
  const r = await attempt(() => $fetch('/api/admin/speech', { method: 'PUT', body }))
  if (r) {
    for (const s of SERVICES) keys[s.id] = { apiKey: '', clearKey: false }
    await refresh()
    // Another service brings other voices.
    await refreshNuxtData(data.value?.languages.map(l => `voices-${l.lang}`))
    ok(done)
  }
  saving.value = false
}

// ---------- Recording ----------
interface Job { status: 'queued' | 'active' | 'done' | 'failed', progress: number, error: string | null, result: { recorded?: number, failed?: string[], later?: string[] } | null }
const job = ref<number | null>(null)
const waits = ref<string | null>(null)
let timer: ReturnType<typeof setTimeout> | undefined
async function follow() {
  clearTimeout(timer)
  if (!job.value) return
  const j = await $fetch<Job>(`/api/admin/jobs/${job.value}`).catch(() => null)
  await refresh()
  if (j?.status === 'done' || j?.status === 'failed') {
    job.value = null
    if (j.status === 'failed') fail({ data: { statusMessage: j.error ?? undefined } })
    else if (j.result?.failed?.length) fail({ data: { statusMessage: `${plural(j.result.failed.length, 'text')} could not be recorded. ${j.result.failed[0]}` } })
    waits.value = j.result?.later?.[0] ?? null
    return
  }
  timer = setTimeout(follow, 3000)
}
watch(() => data.value?.job, (id) => {
  if (!id || job.value) return
  job.value = id
  if (import.meta.client) timer = setTimeout(follow, 1500)
}, { immediate: true })
onMounted(() => { if (job.value) follow() })
onBeforeUnmount(() => clearTimeout(timer))
async function record(redo?: TaughtLang) {
  const r = await attempt(() => $fetch<{ jobId: number }>('/api/admin/speech/record', { method: 'POST', body: redo ? { redo } : {} }))
  if (!r) return
  job.value = r.jobId
  waits.value = null
  await follow()
}
const missing = computed(() => data.value?.languages.some(l => l.voice && l.recorded < l.total))
</script>

<template>
  <UCard
    class="shrink-0"
    :ui="{ body: 'space-y-6' }"
    data-testid="voices"
  >
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div class="max-w-2xl">
        <h2 class="font-semibold text-highlighted">
          Voices
        </h2>
        <p class="text-sm text-muted">
          They read the words and sentences of language courses. Each one is recorded once and kept. Where neither service speaks a language, OpenAI does, if its key is saved above.
        </p>
      </div>
      <UButton
        v-if="missing || job"
        icon="i-lucide-mic"
        :label="job ? 'Recording…' : 'Record what is missing'"
        :loading="!!job"
        :disabled="!!job"
        data-testid="record-missing"
        @click="record()"
      />
    </div>

    <form
      class="grid gap-6 lg:grid-cols-2"
      @submit.prevent="save({ ...keys }, 'Saved. Missing words are being recorded.')"
    >
      <div
        v-for="s in SERVICES"
        :key="s.id"
        class="space-y-2"
      >
        <div class="flex items-center gap-2">
          <h3 class="text-sm font-semibold text-highlighted">
            {{ SERVICE_NAMES[s.id] }}
          </h3>
          <UBadge
            :label="data?.ready[s.id] ? 'Ready' : data?.[s.id].hasKey ? 'Enter the key again' : 'No key'"
            :color="data?.ready[s.id] ? 'success' : data?.[s.id].hasKey ? 'warning' : 'neutral'"
            variant="soft"
          />
        </div>
        <p class="text-sm text-muted">
          {{ s.about }}
        </p>
        <UFormField
          label="API key"
          :help="s.help"
        >
          <div class="flex gap-2">
            <UInput
              v-model="keys[s.id].apiKey"
              type="password"
              autocomplete="off"
              :placeholder="keys[s.id].clearKey ? 'Will be removed' : data?.[s.id].hasKey ? `Saved, ends in ${data[s.id].hint}` : 'Paste the key'"
              class="flex-1"
              :data-testid="`key-${s.id}`"
              @update:model-value="keys[s.id].clearKey = false"
            />
            <UButton
              v-if="data?.[s.id].hasKey && !keys[s.id].clearKey"
              icon="i-lucide-trash-2"
              color="neutral"
              variant="ghost"
              :aria-label="`Remove the ${SERVICE_NAMES[s.id]} key`"
              @click="keys[s.id] = { apiKey: '', clearKey: true }"
            />
          </div>
        </UFormField>
      </div>
      <div
        v-if="typed"
        class="lg:col-span-2"
      >
        <UButton
          type="submit"
          label="Save keys"
          :loading="saving"
          data-testid="save-voices"
        />
      </div>
    </form>

    <p
      v-if="waits"
      class="rounded-xl bg-warning/10 p-3 text-sm"
    >
      {{ waits }} The rest is recorded by itself later.
    </p>

    <ul
      v-if="data?.languages.length"
      class="divide-y divide-default border-t border-default"
    >
      <AdminVoiceRow
        v-for="l in data.languages"
        :key="l.lang"
        :row="l"
        :busy="!!job"
        @choose="v => save({ voices: { [l.lang]: v } }, `${languageOf(l.lang).name} has its voice.`)"
        @redo="record(l.lang)"
      />
    </ul>
    <p
      v-else
      class="border-t border-default pt-4 text-sm text-muted"
    >
      Add words to a language course, and its language shows here.
    </p>
  </UCard>
</template>
