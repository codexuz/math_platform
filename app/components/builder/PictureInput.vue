<script setup lang="ts">
import { createReusableTemplate } from '@vueuse/core'

/**
 * A word's picture: dropped, pasted, chosen from a file or from the library. An emoji can stand in
 * where there is none. `small` is a button that opens the same choices.
 */
const image = defineModel<string | null | undefined>('image', { required: true })
const emoji = defineModel<string>('emoji', { required: true })
const props = defineProps<{ small?: boolean, /** What it is a picture of, for screen readers. */ of?: string }>()
const { fail } = useAdminToast()
const open = ref(false)
const over = ref(false)
const progress = ref<number | null>(null)
const picker = useTemplateRef('picker')
const library = ref(false)

async function send(file: File | null | undefined) {
  if (!file || progress.value !== null) return
  if (!file.type.startsWith('image/')) return fail({ data: { statusMessage: 'That is not a picture. PNG, JPEG, GIF, WebP and SVG work.' } })
  progress.value = 0
  try {
    image.value = (await uploadMedia(file, (n) => { progress.value = n })).url
    open.value = false
  } catch (e) {
    fail(e)
  } finally {
    progress.value = null
  }
}
function choose(e: Event) {
  const input = e.target as HTMLInputElement
  void send(input.files?.[0])
  input.value = ''
}
function drop(e: DragEvent) {
  over.value = false
  void send(e.dataTransfer?.files[0])
}
/** Ctrl+V anywhere in the window puts a copied picture here; copied text goes where it was meant to. */
function paste(e: ClipboardEvent) {
  if (props.small && !open.value) return
  const file = [...(e.clipboardData?.files ?? [])].find(f => f.type.startsWith('image/'))
  if (!file) return
  e.preventDefault()
  void send(file)
}
onMounted(() => window.addEventListener('paste', paste))
onBeforeUnmount(() => window.removeEventListener('paste', paste))
const [DefineChoices, Choices] = createReusableTemplate()
</script>

<template>
  <div>
    <DefineChoices>
      <div class="flex items-center gap-4">
        <button
          type="button"
          class="relative grid size-24 shrink-0 place-items-center overflow-hidden rounded-xl border-2 focus-visible:outline-2 focus-visible:outline-primary"
          :class="over ? 'border-primary bg-primary/10' : image ? 'border-default' : 'border-dashed border-accented bg-elevated/40 hover:border-primary/60'"
          :aria-label="image ? 'Change the picture' : 'Upload a picture'"
          data-testid="picture-drop"
          @click="picker?.click()"
          @dragover.prevent="over = true"
          @dragleave="over = false"
          @drop.prevent="drop"
        >
          <WordPicture
            v-if="image || (emoji && progress === null)"
            :image="image"
            :emoji="emoji"
            :class="image ? 'size-full rounded-none' : 'size-full text-5xl'"
          />
          <UIcon
            v-else-if="progress === null"
            name="i-lucide-image-up"
            class="size-8 text-primary"
          />
          <span
            v-if="progress !== null"
            class="absolute inset-0 grid place-items-center bg-default/85 text-sm font-semibold text-highlighted tabular"
            role="status"
          >{{ progress }}%</span>
        </button>
        <div class="min-w-0 flex-1 space-y-2">
          <div class="flex flex-wrap gap-1.5">
            <UButton
              :label="image ? 'Change' : 'Upload'"
              icon="i-lucide-image-up"
              size="sm"
              color="neutral"
              variant="outline"
              @click="picker?.click()"
            />
            <UButton
              label="Library"
              icon="i-lucide-images"
              size="sm"
              color="neutral"
              variant="outline"
              @click="library = true"
            />
            <UButton
              v-if="image"
              label="Remove"
              icon="i-lucide-x"
              size="sm"
              color="neutral"
              variant="ghost"
              data-testid="picture-remove"
              @click="image = null"
            />
          </div>
          <div class="flex items-center gap-2 text-sm text-muted">
            <span v-if="image">Or drop or paste another one here.</span>
            <template v-else>
              <span>Drop or paste one here. Without a picture an emoji shows:</span>
              <BuilderEmojiInput v-model="emoji" />
            </template>
          </div>
        </div>
      </div>
    </DefineChoices>

    <UPopover
      v-if="small"
      v-model:open="open"
    >
      <UButton
        color="neutral"
        variant="outline"
        class="size-10 justify-center overflow-hidden p-0 text-2xl leading-none"
        :aria-label="`${image || emoji ? 'Change' : 'Add'} the picture${of ? ` of ${of}` : ''}`"
        data-testid="picture"
      >
        <WordPicture
          v-if="image || emoji"
          :image="image"
          :emoji="emoji"
          class="size-full rounded-none"
        />
        <UIcon
          v-else
          name="i-lucide-image-plus"
          class="size-5 text-muted"
        />
      </UButton>
      <template #content>
        <div class="w-84 max-w-[calc(100vw-2rem)] p-3">
          <Choices />
        </div>
      </template>
    </UPopover>
    <Choices v-else />

    <input
      ref="picker"
      type="file"
      accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml"
      class="hidden"
      data-testid="picture-file"
      @change="choose"
    >
    <AdminMediaPicker
      v-model:open="library"
      kind="image"
      @pick="m => { image = m.url; open = false }"
    />
  </div>
</template>
