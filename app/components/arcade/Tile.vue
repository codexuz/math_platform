<script setup lang="ts">
/** A game's sign on a tile in its colour. */
import { ARCADE_LOOK } from '#shared/look'

defineProps<{ game: ArcadeKind, /** On a strip of the same colour. */ light?: boolean }>()
</script>

<template>
  <span
    class="grid size-13 shrink-0 place-items-center rounded-2xl"
    :class="light ? 'bg-white/20' : ''"
    :style="light ? undefined : { backgroundImage: `linear-gradient(145deg, ${ARCADE_LOOK[game].from}, ${ARCADE_LOOK[game].to})` }"
  ><ArcadeGlyph
    :game="game"
    class="size-[58%]"
  /></span>
</template>
