<script setup lang="ts">
/**
 * Writing a formula without knowing LaTeX: a visual maths field (MathLive) where typing 1/2 makes a
 * fraction and ^ goes up into a power, buttons for the structures and symbols school maths needs,
 * and a preview of what the student will see. Saves the LaTeX the text keeps between $…$.
 */
import type { MathfieldElement } from 'mathlive'

const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ latex: string, display: boolean, editing: boolean, start?: string }>()
const emit = defineEmits<{ save: [latex: string, display: boolean], remove: [] }>()

const host = ref<HTMLElement>()
const value = ref('')
const ownLine = ref(false)
const ready = ref(false)
let field: MathfieldElement | null = null

/** What each button shows (LaTeX, drawn with KaTeX) and what it puts in: #@ takes what is selected or just typed, #? is a box to fill. */
const STRUCTURES = [
  { label: 'Fraction', show: '\\frac{a}{b}', put: '\\frac{#@}{#?}' },
  { label: 'Mixed number', show: '2\\frac{1}{3}', put: '#?\\frac{#?}{#?}' },
  { label: 'Power', show: 'x^{n}', put: '#@^{#?}' },
  { label: 'Square', show: 'x^{2}', put: '#@^{2}' },
  { label: 'Index', show: 'x_{n}', put: '#@_{#?}' },
  { label: 'Square root', show: '\\sqrt{x}', put: '\\sqrt{#0}' },
  { label: 'Root', show: '\\sqrt[n]{x}', put: '\\sqrt[#?]{#0}' },
  { label: 'Brackets', show: '(x)', put: '\\left(#0\\right)' },
  { label: 'Absolute value', show: '|x|', put: '\\left|#0\\right|' },
  { label: 'Degrees', show: '30^{\\circ}', put: '#@^{\\circ}' },
  { label: 'Recurring decimal', show: '0,(3)', put: '#?,(#?)' },
  { label: 'Line segment', show: '\\overline{AB}', put: '\\overline{#0}' }
] as const
const SYMBOLS = [
  ['\\times', 'times'], ['\\div', 'divided by'], ['\\cdot', 'dot'], ['\\pm', 'plus or minus'],
  ['=', 'equals'], ['\\ne', 'not equal'], ['<', 'less than'], ['>', 'greater than'],
  ['\\le', 'at most'], ['\\ge', 'at least'], ['\\approx', 'about'], ['\\%', 'percent'],
  ['\\pi', 'pi'], ['\\angle', 'angle'], ['\\triangle', 'triangle'], ['\\perp', 'perpendicular'],
  ['\\parallel', 'parallel'], ['\\infty', 'infinity'], ['\\alpha', 'alpha'], ['\\Rightarrow', 'so']
] as const
const glyph = (tex: string) => renderMathText(`$${tex}$`)

async function mount(el: HTMLElement) {
  ready.value = false
  value.value = props.latex
  ownLine.value = props.display
  const { MathfieldElement } = await import('mathlive')
  // KaTeX's fonts are already on the page; no sounds.
  MathfieldElement.fontsDirectory = null
  MathfieldElement.soundsDirectory = null
  if (host.value !== el) return
  const mf = new MathfieldElement()
  mf.setAttribute('aria-label', 'Formula')
  mf.dataset.testid = 'formula-field'
  mf.className = 'rt-mathfield'
  // MathLive takes its settings only once the field is on the page.
  el.replaceChildren(mf)
  mf.mathVirtualKeyboardPolicy = 'manual'
  mf.menuItems = []
  mf.smartFence = true
  mf.value = props.latex
  mf.addEventListener('input', () => { value.value = mf.value })
  mf.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      save()
    } else if (e.key === 'Escape') {
      // The field would keep Escape for itself; here it closes the dialog.
      e.preventDefault()
      open.value = false
    }
  })
  field = mf
  ready.value = true
  if (props.start) put(props.start)
  setTimeout(() => mf.focus(), 50)
}
// The dialog's body is created each time it opens: the field goes in once its box is there.
watch(host, (el) => {
  field = null
  if (el) mount(el)
})

function put(latex: string) {
  if (!field) return
  field.executeCommand(['insert', latex, { focus: true, selectionMode: 'placeholder' }])
  value.value = field.value
}
const preview = computed(() => (value.value.trim() ? renderMathText(ownLine.value ? `$$${value.value}$$` : `$${value.value}$`) : ''))
function save() {
  const latex = (field?.value ?? value.value).trim()
  if (!latex && props.editing) emit('remove')
  else if (latex) emit('save', latex, ownLine.value)
  open.value = false
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="editing ? 'Edit formula' : 'Insert a formula'"
    description="Type as on a calculator: / makes a fraction, ^ a power. Or use the buttons."
    :ui="{ content: 'sm:max-w-2xl' }"
  >
    <template #body>
      <div class="space-y-4">
        <div
          ref="host"
          class="min-h-16 rounded-xl bg-elevated p-1 focus-within:bg-default focus-within:ring-2 focus-within:ring-primary"
        />

        <div class="space-y-2">
          <p class="text-xs font-semibold tracking-wide text-muted uppercase">
            Structures
          </p>
          <div class="flex flex-wrap gap-1.5">
            <UTooltip
              v-for="s in STRUCTURES"
              :key="s.label"
              :text="s.label"
            >
              <button
                type="button"
                class="grid h-11 min-w-12 place-items-center rounded-lg border border-default bg-default px-2 text-highlighted transition-colors hover:border-primary/40 hover:bg-primary/5 disabled:opacity-50"
                :aria-label="s.label"
                :disabled="!ready"
                :data-testid="`formula-put-${s.label.toLowerCase().replace(/\s+/g, '-')}`"
                @mousedown.prevent
                @click="put(s.put)"
                v-html="glyph(s.show)"
              />
            </UTooltip>
          </div>
        </div>

        <div class="space-y-2">
          <p class="text-xs font-semibold tracking-wide text-muted uppercase">
            Symbols
          </p>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="[tex, name] in SYMBOLS"
              :key="tex"
              type="button"
              class="grid size-10 place-items-center rounded-lg border border-default bg-default text-highlighted transition-colors hover:border-primary/40 hover:bg-primary/5 disabled:opacity-50"
              :aria-label="name"
              :title="name"
              :disabled="!ready"
              @mousedown.prevent
              @click="put(tex)"
              v-html="glyph(tex)"
            />
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-elevated/60 px-4 py-3">
          <div class="min-w-0">
            <p class="text-xs font-semibold tracking-wide text-muted uppercase">
              Students see
            </p>
            <div
              v-if="preview"
              class="mt-1 overflow-x-auto text-lg text-highlighted"
              data-testid="formula-preview"
              v-html="preview"
            />
            <p
              v-else
              class="mt-1 text-sm text-dimmed"
            >
              Nothing yet
            </p>
          </div>
          <USwitch
            v-model="ownLine"
            label="On its own line"
          />
        </div>
      </div>
    </template>
    <template #footer>
      <div class="flex w-full items-center gap-2">
        <UButton
          v-if="editing"
          label="Remove"
          icon="i-lucide-trash-2"
          color="error"
          variant="ghost"
          @click="emit('remove'); open = false"
        />
        <UButton
          label="Cancel"
          color="neutral"
          variant="ghost"
          class="ms-auto"
          @click="open = false"
        />
        <UButton
          :label="editing ? 'Save formula' : 'Insert'"
          icon="i-lucide-check"
          :disabled="!value.trim() && !editing"
          data-testid="formula-save"
          @click="save"
        />
      </div>
    </template>
  </UModal>
</template>
