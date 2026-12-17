<script setup lang="ts">
/**
 * A question-editor text field that takes pictures: paste one (a screenshot, an image copied from a
 * page, or text from Word or Google Docs with pictures in it), drop a file on it, or pick one with
 * the picture button. Each picture is uploaded (and compressed) and written into the text as
 * ![](/media/…) where the cursor is.
 */
const props = defineProps<{ multiline?: boolean, rows?: number, placeholder?: string, testid?: string, size?: 'xs' | 'sm' | 'md' }>()
const model = defineModel<string>({ default: '' })
const { fail } = useAdminToast()

const wrap = ref<HTMLElement>()
const busy = ref(0)
const pickerOpen = ref(false)
let caret: { start: number, end: number } | null = null

function field() {
  return wrap.value?.querySelector<HTMLInputElement | HTMLTextAreaElement>('textarea, input')
}
function remember() {
  const el = field()
  if (el) caret = { start: el.selectionStart ?? model.value.length, end: el.selectionEnd ?? model.value.length }
}
function insert(text: string) {
  const v = model.value ?? ''
  const at = caret ?? { start: v.length, end: v.length }
  const before = v.slice(0, at.start)
  // A picture in a long text goes on its own line; in a one-line field it just follows.
  const sep = props.multiline && before && !before.endsWith('\n') ? '\n' : before && !/\s$/.test(before) ? ' ' : ''
  const piece = `${sep}${text}`
  model.value = `${before}${piece}${v.slice(at.end)}`
  const pos = before.length + piece.length
  caret = { start: pos, end: pos }
  nextTick(() => {
    const el = field()
    el?.focus()
    el?.setSelectionRange(pos, pos)
  })
}

async function uploadFiles(files: File[]) {
  for (const f of files) {
    busy.value++
    try {
      const item = await uploadMedia(f)
      if (item.kind !== 'image') throw { data: { statusMessage: 'Only pictures can go into the text.' } }
      insert(textImage(f.name && !/^(image|pasted-\d+)\.\w+$/.test(f.name) ? f.name.replace(/\.\w+$/, '') : '', item.url))
    } catch (e) {
      fail(e)
    } finally {
      busy.value--
    }
  }
}

/** Pictures pasted as data: URLs inside HTML (Word, Google Docs, some sites). */
async function htmlImages(html: string): Promise<File[]> {
  const srcs = [...html.matchAll(/<img[^>]+src="(data:image\/[a-z+]+;base64,[^"]+)"/gi)].map(m => m[1]!).slice(0, 10)
  return Promise.all(srcs.map(async (src, i) => {
    const blob = await (await fetch(src)).blob()
    return new File([blob], `pasted-${i + 1}.${blob.type.split('/')[1]?.replace('+xml', '') ?? 'png'}`, { type: blob.type })
  }))
}

async function onPaste(e: ClipboardEvent) {
  const data = e.clipboardData
  if (!data) return
  remember()
  const files = [...data.files].filter(f => f.type.startsWith('image/'))
  if (files.length) {
    e.preventDefault()
    // Copying an image from a page often also carries its HTML or link; the picture is what counts.
    return uploadFiles(files)
  }
  const html = data.getData('text/html')
  if (html && /<img[^>]+src="data:image\//i.test(html)) {
    e.preventDefault()
    const text = data.getData('text/plain')
    if (text.trim()) insert(text)
    return uploadFiles(await htmlImages(html))
  }
}
function onDrop(e: DragEvent) {
  const files = [...(e.dataTransfer?.files ?? [])].filter(f => f.type.startsWith('image/'))
  if (!files.length) return
  e.preventDefault()
  remember()
  uploadFiles(files)
}
function openPicker() {
  remember()
  pickerOpen.value = true
}
const images = computed(() => [...(model.value ?? '').matchAll(TEXT_IMAGE_RE)].map(m => m[2]!))
</script>

<template>
  <div
    ref="wrap"
    class="space-y-1.5"
    @paste="onPaste"
    @drop="onDrop"
    @dragover.prevent
    @focusout="remember"
  >
    <div class="relative">
      <UTextarea
        v-if="multiline"
        v-model="model"
        :rows="rows ?? 3"
        autoresize
        :placeholder="placeholder"
        class="w-full"
        :ui="{ base: 'pe-10' }"
        :data-testid="testid"
      />
      <UInput
        v-else
        v-model="model"
        :placeholder="placeholder"
        :size="size"
        class="w-full"
        :ui="{ base: 'pe-9' }"
        :data-testid="testid"
      />
      <UButton
        :icon="busy ? 'i-lucide-loader-circle' : 'i-lucide-image-plus'"
        size="xs"
        color="neutral"
        variant="ghost"
        class="absolute end-1 top-1"
        :class="busy ? '[&_svg]:animate-spin' : ''"
        :aria-label="busy ? 'Uploading' : 'Add a picture'"
        :data-testid="testid ? `${testid}-image` : undefined"
        @mousedown.prevent
        @click="openPicker"
      />
    </div>
    <div
      v-if="images.length"
      class="flex flex-wrap gap-1.5"
    >
      <img
        v-for="src in images"
        :key="src"
        :src="`${src}/thumb`"
        alt=""
        class="h-12 rounded border border-default bg-white object-contain"
        @error="($event.target as HTMLImageElement).src = src"
      >
    </div>
    <AdminMediaPicker
      v-model:open="pickerOpen"
      kind="image"
      @pick="m => insert(textImage('', m.url))"
    />
  </div>
</template>
