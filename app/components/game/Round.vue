<script setup lang="ts">
/**
 * The answers of a round. It sends the learner's first complete move, which the page checks; `done`
 * is set once it was checked, and the answers then show how it should have been.
 */
defineProps<{ round: Round, done: { right: boolean } | null }>()
defineEmits<{ move: [Move] }>()
</script>

<template>
  <GameMeet
    v-if="round.game === 'meet'"
    :round="round"
    @move="$emit('move', $event)"
  />
  <GamePairs
    v-else-if="round.game === 'pairs'"
    :round="round"
    :done="done"
    @move="$emit('move', $event)"
  />
  <GameSort
    v-else-if="round.game === 'sort'"
    :round="round"
    :done="done"
    @move="$emit('move', $event)"
  />
  <GameOrder
    v-else-if="round.game === 'order'"
    :round="round"
    :done="done"
    @move="$emit('move', $event)"
  />
  <GameWrite
    v-else-if="round.game === 'write'"
    :round="round"
    :done="done"
    @move="$emit('move', $event)"
  />
  <GameChoose
    v-else
    :round="round"
    :done="done"
    @move="$emit('move', $event)"
  />
</template>
