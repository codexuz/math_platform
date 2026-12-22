<script setup lang="ts">
/**
 * The game for a round. It sends the learner's first complete move, which the page checks; `done`
 * is set once it was checked, and the game then shows how it should have been.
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
  <GameCatch
    v-else-if="round.game === 'catch'"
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
  <GamePlace
    v-else-if="round.game === 'place'"
    :round="round"
    :done="done"
    @move="$emit('move', $event)"
  />
  <GameBalance
    v-else-if="round.game === 'balance'"
    :round="round"
    :done="done"
    @move="$emit('move', $event)"
  />
  <GameSum
    v-else-if="round.mode === 'sum'"
    :round="round"
    :done="done"
    @move="$emit('move', $event)"
  />
  <GameOrder
    v-else
    :round="round"
    :done="done"
    @move="$emit('move', $event)"
  />
</template>
