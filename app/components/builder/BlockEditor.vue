<script setup lang="ts">
/** Editing one block of a lecture in place. Nothing is kept until Save. */
const props = defineProps<{ kind: BlockKind, data?: BlockData, subject: CourseSubject, ai: boolean, media: Record<number, MediaItem>, asks: { value: number, label: string }[], save: (d: BlockData) => Promise<boolean> }>()
const emit = defineEmits<{ close: [], changed: [boolean] }>()
const { fail } = useAdminToast()
const form = ref<BlockForm>(props.data ? blockForm(props.data) : emptyBlock(props.kind))
const first = JSON.stringify(blockOut(form.value))
const changed = computed(() => JSON.stringify(blockOut(form.value)) !== first)
watch(changed, v => emit('changed', v))
const lang = ref<Lang3>('uz')
const uploads = ref({ ...props.media })
const busy = ref(false)
async function done() {
  const out = blockOut(form.value)
  if ('error' in out) return fail({ data: { statusMessage: out.error } })
  busy.value = true
  const kept = await props.save(out.data)
  busy.value = false
  if (kept) emit('close')
}
const picker = ref(false)
const fileName = ref('')
function picked(m: MediaItem) {
  const f = form.value
  if (f.kind === 'file') {
    uploads.value[m.id] = m
    f.mediaId = m.id
  } else if (f.kind === 'image' || f.kind === 'audio') {
    f.url = m.url
    fileName.value = m.name
  }
}
</script>

<template>
  <div class="space-y-4">
    <template v-if="form.kind === 'video' || form.kind === 'text'">
      <div class="flex justify-end">
        <BuilderLangs
          v-model="lang"
          :items="langChips(form.kind === 'text' ? form.body : form.title)"
          :label="form.kind === 'text' ? 'Text' : 'Title'"
        />
      </div>
      <AdminVideoBlock
        v-if="form.kind === 'video'"
        v-model="form"
        :lang="lang"
        :media="uploads"
        :asks="asks"
        @media="m => { uploads[m.id] = m }"
      />
      <AdminTextField
        v-else
        :key="lang"
        v-model="form.body[lang]"
        multiline
        :rows="8"
        :placeholder="lang === 'uz' ? 'Explain it here. Add formulas and pictures with the buttons.' : form.body.uz"
        testid="block-text"
      />
    </template>

    <BuilderWordPicker
      v-else-if="form.kind === 'words'"
      v-model="form.words"
      :lang="subject as TaughtLang"
      :max="60"
      :ai="ai"
    />

    <template v-else-if="form.kind === 'embed'">
      <UFormField
        label="Link"
        help="From “Share” or “Embed” on the page. Learners use it inside the lesson. Pages that forbid this stay empty, so look at it after saving."
      >
        <UInput
          v-model="form.url"
          type="url"
          icon="i-lucide-link"
          placeholder="https://wordwall.net/resource/…"
          :maxlength="1000"
          autofocus
          class="w-full"
          data-testid="block-link"
        />
      </UFormField>
      <BuilderLocField
        v-model="form.title"
        label="Title"
        :maxlength="160"
      />
    </template>

    <template v-else>
      <img
        v-if="form.kind === 'image' && form.url"
        :src="form.url"
        alt=""
        class="mx-auto max-h-80 rounded-xl"
      >
      <audio
        v-if="form.kind === 'audio' && form.url"
        :key="form.url"
        :src="form.url"
        controls
        class="w-full"
      />
      <button
        v-if="form.kind === 'file' ? !form.mediaId : !form.url"
        type="button"
        class="flex min-h-32 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-default text-sm font-medium text-toned hover:border-primary/60 hover:text-highlighted focus-visible:outline-2 focus-visible:outline-primary"
        data-testid="block-pick"
        @click="picker = true"
      >
        <UIcon
          :name="blockLook(kind).icon"
          class="size-7 text-primary"
        />
        Upload or choose {{ { image: 'a picture', audio: 'a recording', file: 'a file' }[form.kind] }}
      </button>
      <div
        v-else
        class="flex items-center gap-3 text-sm text-muted"
      >
        <span class="min-w-0 flex-1 truncate">{{ form.kind === 'file' ? uploads[form.mediaId!]?.name : fileName }}</span>
        <UButton
          label="Change"
          color="neutral"
          variant="outline"
          size="sm"
          @click="picker = true"
        />
      </div>
      <BuilderLocField
        v-if="form.kind === 'image'"
        v-model="form.caption"
        label="Caption"
        :maxlength="300"
        testid="block-caption"
      />
      <BuilderLocField
        v-else
        v-model="form.title"
        :label="form.kind === 'file' ? 'Name learners see' : 'Title'"
        :maxlength="160"
      />
      <UFormField
        v-if="form.kind === 'audio'"
        label="Its text"
        help="Learners can open it to read along."
      >
        <UTextarea
          v-model="form.transcript"
          :rows="4"
          :maxrows="14"
          autoresize
          :maxlength="10000"
          class="w-full"
        />
      </UFormField>
      <AdminMediaPicker
        v-model:open="picker"
        :kind="form.kind"
        @pick="picked"
      />
    </template>

    <div class="flex justify-end gap-2 border-t border-default pt-3">
      <UButton
        label="Cancel"
        color="neutral"
        variant="ghost"
        @click="emit('close')"
      />
      <UButton
        :label="data ? 'Save' : 'Add to the lecture'"
        :loading="busy"
        data-testid="block-save"
        @click="done"
      />
    </div>
  </div>
</template>
