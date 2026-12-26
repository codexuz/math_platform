<script setup lang="ts">
/** A language's voice: choose it, hear it, and read again what another voice recorded. */
const props = defineProps<{ row: { lang: TaughtLang, chosen: VoiceRef | null, voice: VoiceRef | null, total: number, recorded: number, other: number, example: string }, busy: boolean }>()
const emit = defineEmits<{ choose: [voice: VoiceRef], redo: [] }>()
const attempt = useTry()
const { speak } = useSpeech()
const { data } = useVoices(props.row.lang)
const voice = ref(props.row.voice ?? undefined)
watch(() => props.row.voice, (v) => { voice.value = v ?? undefined })
const listening = ref(false)
async function listen() {
  listening.value = true
  const r = await attempt(() => $fetch<{ url: string }>('/api/admin/speech/say', { method: 'POST', body: { lang: props.row.lang, text: props.row.example, voice: voice.value } }))
  listening.value = false
  if (r) speak({ text: props.row.example, lang: props.row.lang, url: r.url })
}
</script>

<template>
  <li
    class="flex flex-wrap items-center gap-x-4 gap-y-2 py-3"
    :data-testid="`voice-${row.lang}`"
  >
    <div class="w-44">
      <p class="flex items-center gap-2 font-medium text-highlighted">
        <FlagIcon :code="row.lang" />{{ languageOf(row.lang).name }}
      </p>
      <p class="text-sm text-muted">
        {{ row.recorded }} of {{ row.total }} recorded
      </p>
    </div>
    <p
      v-if="!row.voice"
      class="flex-1 text-sm text-muted"
    >
      No service that is set up speaks it. {{ SPEECHIFY_VOICES[row.lang] ? 'Speechify does.' : 'OpenAI does.' }} Until then learners see its words without sound.
    </p>
    <template v-else>
      <USelectMenu
        v-model="voice"
        :items="voiceItems(data.voices)"
        value-key="value"
        :aria-label="`Voice for ${languageOf(row.lang).name}`"
        :search-input="{ placeholder: 'Find a voice' }"
        class="w-60"
        @update:model-value="v => v && v !== row.voice && emit('choose', v)"
      >
        <span class="truncate">{{ voiceName(voice ?? null, data.voices) }}</span>
      </USelectMenu>
      <UButton
        icon="i-lucide-volume-2"
        :label="`Hear “${row.example.length > 18 ? `${row.example.slice(0, 18)}…` : row.example}”`"
        color="neutral"
        variant="outline"
        :loading="listening"
        @click="listen"
      />
      <UButton
        v-if="row.other"
        icon="i-lucide-refresh-cw"
        :label="`Record ${row.other} again with this voice`"
        color="neutral"
        variant="ghost"
        :disabled="busy"
        @click="emit('redo')"
      />
    </template>
  </li>
</template>
