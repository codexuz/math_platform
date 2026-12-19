<script setup lang="ts">
/** A formula inside the visual text editor: shown as the student sees it; a click opens the formula dialog. */
import { NodeViewWrapper, nodeViewProps } from '@tiptap/vue-3'

const props = defineProps(nodeViewProps)
const html = computed(() => {
  const latex = String(props.node.attrs.latex ?? '')
  return latex.trim() ? renderMathText(props.node.attrs.display ? `$$${latex}$$` : `$${latex}$`) : ''
})
function edit() {
  const pos = props.getPos()
  if (typeof pos !== 'number') return
  props.extension.options.onEdit({ pos, latex: props.node.attrs.latex, display: props.node.attrs.display })
}
</script>

<template>
  <NodeViewWrapper
    as="span"
    class="rt-math"
    :class="[node.attrs.display && 'rt-math-display', selected && 'rt-math-selected']"
    role="button"
    tabindex="-1"
    :title="'Edit formula'"
    data-testid="rt-math"
    @click.prevent="edit"
  >
    <span
      v-if="html"
      v-html="html"
    />
    <span
      v-else
      class="text-dimmed"
    >formula</span>
  </NodeViewWrapper>
</template>
