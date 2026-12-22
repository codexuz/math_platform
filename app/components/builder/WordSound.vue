<script setup lang="ts">
/** How a word sounds: hear it, read it again with another voice, or put a teacher's own recording in its place. */
const props = defineProps<{ say: Say, /** The word in the form is the one that was saved. */ same: boolean }>()
const emit = defineEmits<{ changed: [] }>()
const attempt = useTry()
const { ok } = useAdminToast()
const { speak } = useSpeech()
const url = ref(props.say.url)
const { data } = useVoices(props.say.lang)
const voice = ref<VoiceRef>()
watch(data, (d) => { voice.value ??= d.usual ?? undefined }, { immediate: true })
const busy = ref<'read' | 'upload' | null>(null)
function took(r: { url: string } | undefined | null, done: string) {
  busy.value = null
  if (!r) return
  url.value = r.url
  speak({ ...props.say, url: r.url })
  ok(done)
  emit('changed')
}
async function read() {
  busy.value = 'read'
  took(await attempt(() => $fetch<{ url: string }>('/api/admin/speech/say', { method: 'POST', body: { lang: props.say.lang, text: props.say.text, voice: voice.value, keep: true } })), 'Recorded. Learners hear this one now.')
}
const picker = useTemplateRef('picker')
async function upload(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  busy.value = 'upload'
  const body = new FormData()
  body.append('lang', props.say.lang)
  body.append('text', props.say.text)
  body.append('file', file)
  took(await attempt(() => $fetch<{ url: string }>('/api/admin/speech/upload', { method: 'POST', body })), 'Your recording is used now.')
}
</script>

<template>
  <section
    class="rounded-xl bg-elevated/50 p-3"
    aria-label="Sound"
    data-testid="word-sound"
  >
    <p
      v-if="!same"
      class="text-sm text-muted"
    >
      The word changed. Save it, and it is recorded again.
    </p>
    <div
      v-else
      class="flex flex-wrap items-center gap-2"
    >
      <UButton
        icon="i-lucide-volume-2"
        :label="url ? 'Listen' : 'Not recorded yet'"
        :disabled="!url"
        variant="soft"
        data-testid="word-listen"
        @click="speak({ ...say, url })"
      />
      <template v-if="data.voices.length">
        <USelectMenu
          v-model="voice"
          :items="voiceItems(data.voices)"
          value-key="value"
          aria-label="Voice"
          :search-input="{ placeholder: 'Find a voice' }"
          class="min-w-40 flex-1"
          data-testid="word-voice"
        />
        <UButton
          icon="i-lucide-mic"
          :label="url ? 'Record again' : 'Record'"
          color="neutral"
          variant="outline"
          :loading="busy === 'read'"
          :disabled="!!busy || !voice"
          data-testid="word-record"
          @click="read"
        />
      </template>
      <UButton
        icon="i-lucide-upload"
        label="Upload"
        color="neutral"
        variant="outline"
        :loading="busy === 'upload'"
        :disabled="!!busy"
        aria-label="Upload your own recording"
        @click="picker?.click()"
      />
      <input
        ref="picker"
        type="file"
        accept="audio/*"
        class="hidden"
        data-testid="word-upload"
        @change="upload"
      >
    </div>
  </section>
</template>
