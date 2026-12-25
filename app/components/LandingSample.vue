<script setup lang="ts">
/** A sample of one kind of exercise for the landing page, drawn with the app's own tiles. A picture only: nothing in it can be pressed. */
defineProps<{ kind: 'choose' | 'listen' | 'gap' | 'order' | 'sort' | 'write' }>()
const { t } = useI18n()
const BARS = [10, 18, 28, 14, 32, 20, 26, 12, 22, 16]
const row = 'tile flex min-h-10 items-center gap-2.5 px-3 text-sm font-semibold text-highlighted sm:min-h-12 sm:text-base'
const card = 'flex min-h-16 items-center justify-center rounded-xl border border-default bg-elevated/60 px-3 text-center font-bold text-highlighted sm:min-h-20'
</script>

<template>
  <div
    aria-hidden="true"
    class="flex aspect-square w-full select-none flex-col justify-center gap-2.5 border-b border-default p-3.5 sm:aspect-[4/3] sm:gap-3 sm:p-6"
  >
    <template v-if="kind === 'choose'">
      <span :class="[card, 'text-xl sm:text-2xl']"><GameLabel label="6 × 7 = ?" /></span>
      <span class="grid grid-cols-2 gap-2">
        <span
          v-for="n in [36, 42, 48, 13]"
          :key="n"
          :class="[row, 'justify-center', n === 42 ? 'tile-ok' : '']"
        >{{ n }}</span>
      </span>
    </template>

    <template v-else-if="kind === 'listen'">
      <span class="flex items-center gap-3 rounded-xl border border-default bg-elevated/60 p-2.5">
        <span class="grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-inverted sm:size-12"><UIcon
          name="i-lucide-volume-2"
          class="size-5 sm:size-6"
        /></span>
        <span class="flex h-8 items-center gap-1 overflow-hidden"><span
          v-for="(h, i) in BARS"
          :key="i"
          class="w-1 shrink-0 rounded-full"
          :class="i < 6 ? 'bg-primary' : 'bg-accented'"
          :style="{ height: `${h}px` }"
        /></span>
      </span>
      <span
        v-for="w in ['der Hund', 'die Katze']"
        :key="w"
        :class="[row, w === 'die Katze' ? 'tile-on' : '']"
      ><span
        class="size-5 shrink-0 rounded-md border-2"
        :class="w === 'die Katze' ? 'border-primary bg-primary' : 'border-accented'"
      />{{ w }}</span>
    </template>

    <template v-else-if="kind === 'gap'">
      <span :class="[card, 'text-base sm:text-lg']"><GameLabel label="She ____ a book." /></span>
      <span class="grid grid-cols-2 gap-2">
        <span
          v-for="w in ['read', 'reads', 'eats', 'eat']"
          :key="w"
          :class="[row, 'justify-center', w === 'reads' ? 'tile-on' : '']"
        >{{ w }}</span>
      </span>
    </template>

    <template v-else-if="kind === 'order'">
      <span class="flex flex-wrap items-center gap-1.5 border-b-2 border-accented pb-2 sm:gap-2">
        <span
          v-for="w in ['We', 'play']"
          :key="w"
          :class="[row, 'tile-on']"
        >{{ w }}</span>
      </span>
      <span class="flex flex-wrap justify-center gap-1.5 pt-1 sm:gap-2">
        <span
          v-for="w in ['at', 'football', 'school']"
          :key="w"
          :class="row"
        >{{ w }}</span>
      </span>
    </template>

    <span
      v-else-if="kind === 'sort'"
      class="overflow-hidden rounded-xl border border-default text-sm sm:text-base"
    >
      <span
        v-for="r in [['', 'der', 'die', 'das'], ['Hund', 1, 0, 0], ['Katze', 0, 1, 0], ['Buch', 0, 0, 1]]"
        :key="r[0]"
        class="grid grid-cols-[1.6fr_1fr_1fr_1fr] items-center border-t border-default px-2.5 py-2 font-semibold text-highlighted first:border-t-0 first:bg-elevated/70 sm:py-2.5"
      ><span>{{ r[0] }}</span><span
        v-for="(c, i) in r.slice(1)"
        :key="i"
        class="grid place-items-center"
      ><template v-if="typeof c === 'string'">{{ c }}</template><span
        v-else
        class="grid size-5 place-items-center rounded-full border-2"
        :class="c ? 'border-primary bg-primary text-inverted' : 'border-accented'"
      ><UIcon
        v-if="c"
        name="i-lucide-check"
        class="size-3.5"
      /></span></span></span>
    </span>

    <template v-else>
      <span :class="[card, 'text-xl sm:text-2xl']"><GameLabel label="3/4 × 12 = ?" /></span>
      <span :class="[row, 'tile-ok justify-center text-xl! sm:text-2xl!']">9</span>
      <span class="flex items-center justify-center gap-1.5 text-sm font-semibold text-success"><UIcon
        name="i-lucide-check"
        class="size-4"
      />{{ t('g.play.right[0]') }}</span>
    </template>
  </div>
</template>
