/**
 * The pieces of the visual text editor (`AdminTextField`): a formula node shown as KaTeX that
 * opens the formula dialog when clicked, an inline picture node, and the plain-text paste that
 * reads $…$ and pictures. The stored text is converted with `mathTextToDoc` / `docToMathText`.
 */
import { InputRule, Node, mergeAttributes } from '@tiptap/core'
import type { NodeViewRenderer } from '@tiptap/core'
import { VueNodeViewRenderer } from '@tiptap/vue-3'
import MathChip from '~/components/MathChip.vue'

export interface MathEditRequest { pos: number | null, latex: string, display: boolean }

export interface MathNodeOptions { onEdit: (r: MathEditRequest) => void }

export const MathNode: Node<MathNodeOptions> = Node.create<MathNodeOptions>({
  name: 'math',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,
  addOptions: () => ({ onEdit: () => {} }),
  addAttributes: () => ({
    latex: { default: '', parseHTML: el => el.getAttribute('data-latex') ?? '' },
    display: { default: false, parseHTML: el => el.getAttribute('data-display') === 'true' }
  }),
  parseHTML: () => [{ tag: 'span[data-math]' }],
  renderHTML: ({ node, HTMLAttributes }) => ['span', mergeAttributes(HTMLAttributes, { 'data-math': '', 'data-latex': node.attrs.latex, 'data-display': String(node.attrs.display) }), node.attrs.display ? `$$${node.attrs.latex}$$` : `$${node.attrs.latex}$`],
  renderText: ({ node }) => (node.attrs.display ? `$$${node.attrs.latex}$$` : `$${node.attrs.latex}$`),
  addNodeView: (): NodeViewRenderer => VueNodeViewRenderer(MathChip),
  addKeyboardShortcuts() {
    return { 'Mod-m': () => (this.options.onEdit({ pos: null, latex: '', display: false }), true) }
  },
  addInputRules() {
    // Typing $x^2$ turns into a formula, for those who know the shorthand.
    return [new InputRule({
      find: /\$([^$\s][^$]*)\$$/,
      handler: ({ state, range, match }) => {
        state.tr.replaceWith(range.from, range.to, this.type.create({ latex: match[1]!, display: false }))
      }
    })]
  }
})

export const InlineImage = Node.create({
  name: 'image',
  group: 'inline',
  inline: true,
  atom: true,
  draggable: true,
  addAttributes: () => ({
    src: { default: '' },
    alt: { default: '' }
  }),
  parseHTML: () => [{ tag: 'img[src^="/media/"]' }, { tag: 'img[src^="/img/"]' }],
  renderHTML: ({ HTMLAttributes }) => ['img', mergeAttributes(HTMLAttributes, { class: 'rt-img', loading: 'lazy' })]
})
