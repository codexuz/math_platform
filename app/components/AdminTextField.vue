<script setup lang="ts">
/**
 * The admin's text field for question texts, options, solutions and lesson notes: a visual editor,
 * so nobody needs to know $…$, **…** or LaTeX. Formulas show as the student sees them and open a
 * formula dialog (buttons, or type as on a calculator); Bold and Picture are buttons. Pictures
 * can also be pasted (a screenshot, an image from a page, or text from Word or Google Docs with
 * pictures) or dropped; each is uploaded, compressed and placed at the cursor.
 *
 * The value stays the same plain text as before (`mathTextToDoc` / `docToMathText`), so what was
 * written by hand and what is written here are interchangeable. One-line fields (options) take
 * no new lines; the toolbar is then two small buttons at the end.
 */
import { EditorContent, useEditor } from '@tiptap/vue-3'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import Bold from '@tiptap/extension-bold'
import HardBreak from '@tiptap/extension-hard-break'
import { Dropcursor, Gapcursor, Placeholder, UndoRedo } from '@tiptap/extensions'
import { Extension } from '@tiptap/core'
import type { EditorView } from '@tiptap/pm/view'

const props = defineProps<{ multiline?: boolean, rows?: number, placeholder?: string, testid?: string, size?: 'xs' | 'sm' | 'md' }>()
const model = defineModel<string>({ default: '' })
const { fail } = useAdminToast()

const busy = ref(0)
const pickerOpen = ref(false)

// The formula dialog: a new formula (pos null) or the one clicked.
const formula = ref<{ open: boolean, pos: number | null, latex: string, display: boolean, start?: string }>({ open: false, pos: null, latex: '', display: false })
function editFormula(r: MathEditRequest, start?: string) {
  formula.value = { open: true, pos: r.pos, latex: r.latex, display: r.display, start }
}

/** One-line fields: Enter does nothing, and pasted lines join with a space. */
const OneLine = Extension.create({
  name: 'oneLine',
  addKeyboardShortcuts: () => ({ 'Enter': () => true, 'Shift-Enter': () => true, 'Mod-Enter': () => true })
})

let lastOut = model.value ?? ''
const editor = useEditor({
  content: mathTextToDoc(lastOut),
  extensions: [
    props.multiline ? Document : Document.extend({ content: 'paragraph' }),
    Paragraph,
    Text,
    Bold,
    ...(props.multiline ? [HardBreak] : [OneLine]),
    UndoRedo,
    Dropcursor.configure({ color: 'var(--ui-primary)', width: 2 }),
    Gapcursor,
    Placeholder.configure({ placeholder: props.placeholder ?? '' }),
    MathNode.configure({ onEdit: r => editFormula(r) }),
    InlineImage
  ],
  editorProps: {
    attributes: {
      'class': 'rt-content',
      'role': 'textbox',
      'aria-multiline': String(!!props.multiline),
      ...(props.testid ? { 'data-testid': `${props.testid}-input` } : {})
    },
    handlePaste: (view, event) => onPaste(view, event),
    handleDrop: (_view, event) => onDrop(event as DragEvent)
  },
  onUpdate: ({ editor: e }) => {
    lastOut = docToMathText(e.getJSON() as RichDoc)
    model.value = lastOut
  }
})
// The value changed from outside (another language, a reset after saving).
watch(model, (v) => {
  const next = v ?? ''
  if (next === lastOut || !editor.value) return
  lastOut = next
  editor.value.commands.setContent(mathTextToDoc(next), { emitUpdate: false })
})
onBeforeUnmount(() => editor.value?.destroy())

// Formulas.
function saveFormula(latex: string, display: boolean) {
  const e = editor.value
  if (!e) return
  const pos = formula.value.pos
  if (pos === null) e.chain().focus().insertContent({ type: 'math', attrs: { latex, display } }).run()
  else e.chain().focus().command(({ tr }) => (tr.setNodeMarkup(pos, undefined, { latex, display }), true)).run()
}
function removeFormula() {
  const e = editor.value
  const pos = formula.value.pos
  if (!e || pos === null) return
  e.chain().focus().deleteRange({ from: pos, to: pos + 1 }).run()
}
const newFormula = (start?: string) => editFormula({ pos: null, latex: '', display: false }, start)

// Pictures.
function insertImage(src: string, alt = '') {
  editor.value?.chain().focus().insertContent({ type: 'image', attrs: { src, alt } }).run()
}
async function uploadFiles(files: File[]) {
  for (const f of files) {
    busy.value++
    try {
      const item = await uploadMedia(f)
      if (item.kind !== 'image') throw { data: { statusMessage: 'Only pictures can go into the text.' } }
      insertImage(item.url, f.name && !/^(image|pasted-\d+)\.\w+$/.test(f.name) ? f.name.replace(/\.\w+$/, '').replace(/[\]\n]/g, '') : '')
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
function pasteText(text: string) {
  const clean = props.multiline ? text.replace(/\r\n?/g, '\n') : text.replace(/\s*[\r\n]+\s*/g, ' ')
  const doc = mathTextToDoc(clean)
  const e = editor.value
  if (!e) return
  // One line goes in as inline content; several as paragraphs.
  e.chain().focus().insertContent(doc.content.length === 1 ? (doc.content[0]!.content ?? []) : doc.content).run()
}
function onPaste(_view: EditorView, e: ClipboardEvent): boolean {
  const data = e.clipboardData
  if (!data) return false
  const files = [...data.files].filter(f => f.type.startsWith('image/'))
  if (files.length) {
    // Copying an image from a page often also carries its HTML or link; the picture is what counts.
    uploadFiles(files)
    return true
  }
  const html = data.getData('text/html')
  // Copied inside the editor: its own formulas and pictures come back as they were.
  if (html.includes('data-math') || html.includes('rt-img')) return false
  const text = data.getData('text/plain')
  if (html && /<img[^>]+src="data:image\//i.test(html)) {
    if (text.trim()) pasteText(text)
    htmlImages(html).then(uploadFiles)
    return true
  }
  if (text) {
    // Text from anywhere else goes in as plain text, reading $…$, **…** and pictures in it.
    pasteText(text)
    return true
  }
  return false
}
function onDrop(e: DragEvent): boolean {
  const files = [...(e.dataTransfer?.files ?? [])].filter(f => f.type.startsWith('image/'))
  if (!files.length) return false
  uploadFiles(files)
  return true
}

const isBold = computed(() => !!editor.value?.isActive('bold'))
const minHeight = computed(() => (props.multiline ? `${Math.max(2, props.rows ?? 3) * 1.6 + 1.25}rem` : undefined))
const QUICK = [
  { label: 'Fraction', tex: '\\frac{a}{b}', start: '\\frac{#0}{#?}' },
  { label: 'Power', tex: 'x^{n}', start: '#?^{#?}' },
  { label: 'Square root', tex: '\\sqrt{x}', start: '\\sqrt{#0}' }
] as const
</script>

<template>
  <div
    class="rt-field group/rt relative rounded-lg bg-elevated transition-colors focus-within:bg-default focus-within:ring-2 focus-within:ring-primary focus-within:ring-inset hover:bg-accented/50 focus-within:hover:bg-default"
    :class="[multiline ? 'rt-multi' : 'rt-single', size && `rt-${size}`]"
    :data-testid="testid"
  >
    <!-- Toolbar of a long text. -->
    <div
      v-if="multiline"
      class="flex flex-wrap items-center gap-0.5 border-b border-default/70 px-1.5 py-1"
      role="toolbar"
      aria-label="Formatting"
    >
      <UTooltip
        text="Bold"
        :kbds="['meta', 'B']"
      >
        <UButton
          icon="i-lucide-bold"
          size="xs"
          :color="isBold ? 'primary' : 'neutral'"
          :variant="isBold ? 'soft' : 'ghost'"
          aria-label="Bold"
          :aria-pressed="isBold"
          @mousedown.prevent
          @click="editor?.chain().focus().toggleBold().run()"
        />
      </UTooltip>
      <span
        class="mx-1 h-5 w-px bg-accented"
        aria-hidden="true"
      />
      <UTooltip
        text="Formula"
        :kbds="['meta', 'M']"
      >
        <UButton
          icon="i-lucide-sigma"
          label="Formula"
          size="xs"
          color="neutral"
          variant="ghost"
          :data-testid="testid ? `${testid}-formula` : undefined"
          @mousedown.prevent
          @click="newFormula()"
        />
      </UTooltip>
      <UTooltip
        v-for="q in QUICK"
        :key="q.label"
        :text="q.label"
      >
        <button
          type="button"
          class="grid h-7 min-w-8 place-items-center rounded-md px-1.5 text-sm text-toned transition-colors hover:bg-accented/60 hover:text-highlighted"
          :aria-label="q.label"
          @mousedown.prevent
          @click="newFormula(q.start)"
          v-html="renderMathText(`$${q.tex}$`)"
        />
      </UTooltip>
      <span
        class="mx-1 h-5 w-px bg-accented"
        aria-hidden="true"
      />
      <UTooltip text="Picture (or paste / drop one)">
        <UButton
          :icon="busy ? 'i-lucide-loader-circle' : 'i-lucide-image-plus'"
          label="Picture"
          size="xs"
          color="neutral"
          variant="ghost"
          :class="busy ? '[&_svg]:animate-spin' : ''"
          :data-testid="testid ? `${testid}-image` : undefined"
          @mousedown.prevent
          @click="pickerOpen = true"
        />
      </UTooltip>
    </div>

    <EditorContent
      :editor="editor"
      class="rt-body"
      :style="{ minHeight }"
    />

    <!-- The two buttons of a one-line field. -->
    <div
      v-if="!multiline"
      class="absolute end-1 top-1 flex items-center gap-0.5"
    >
      <UButton
        icon="i-lucide-sigma"
        size="xs"
        color="neutral"
        variant="ghost"
        aria-label="Insert a formula"
        :data-testid="testid ? `${testid}-formula` : undefined"
        @mousedown.prevent
        @click="newFormula()"
      />
      <UButton
        :icon="busy ? 'i-lucide-loader-circle' : 'i-lucide-image-plus'"
        size="xs"
        color="neutral"
        variant="ghost"
        :class="busy ? '[&_svg]:animate-spin' : ''"
        :aria-label="busy ? 'Uploading' : 'Add a picture'"
        :data-testid="testid ? `${testid}-image` : undefined"
        @mousedown.prevent
        @click="pickerOpen = true"
      />
    </div>

    <MathFormulaDialog
      v-model:open="formula.open"
      :latex="formula.latex"
      :display="formula.display"
      :editing="formula.pos !== null"
      :start="formula.start"
      @save="saveFormula"
      @remove="removeFormula"
    />
    <AdminMediaPicker
      v-model:open="pickerOpen"
      kind="image"
      @pick="m => insertImage(m.url)"
    />
  </div>
</template>
