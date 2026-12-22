<script setup lang="ts">
/** New words, one card at a time: see the picture, hear the word, read what it means. */
const props = defineProps<{ round: MeetRound }>()
const emit = defineEmits<{ move: [Move] }>()
const { t } = useI18n()
const { speak } = useSpeech()
const i = ref(0)
const card = computed(() => props.round.cards[i.value]!)
watch(card, c => speak(c.say), { immediate: true })
const next = () => {
  if (i.value + 1 < props.round.cards.length) i.value++
  else emit('move', [])
}
</script>

<template>
  <div class="flex flex-1 flex-col justify-between gap-4">
    <div class="flex flex-1 items-center justify-center">
      <component
        :is="card.say.url ? 'button' : 'div'"
        :key="i"
        :type="card.say.url ? 'button' : undefined"
        class="tile game-in flex w-full max-w-80 flex-col items-center gap-2 rounded-3xl! border-b-8! px-6 py-8 focus-visible:outline-2 focus-visible:outline-primary"
        :aria-label="card.say.url ? `${t('g.play.listen')}: ${card.label}` : undefined"
        @click="speak(card.say)"
      >
        <WordPicture
          :image="card.image"
          :emoji="card.emoji"
          :class="card.image ? 'mb-2 size-44 rounded-2xl' : 'text-[104px] leading-[124px]'"
        />
        <span
          class="text-center text-4xl font-extrabold leading-tight text-highlighted"
          :lang="card.say.lang"
        >{{ card.label }}</span>
        <span
          v-if="card.sub"
          class="text-lg text-primary"
        >{{ card.sub }}</span>
        <span class="text-lg text-muted">{{ card.meaning }}</span>
        <span
          v-if="card.say.url"
          class="mt-3 grid size-12 place-items-center rounded-full bg-violet-soft text-primary"
        ><UIcon
          name="i-lucide-volume-2"
          class="size-6"
        /></span>
      </component>
    </div>
    <div class="space-y-4 pb-2">
      <div
        class="flex justify-center gap-1.5"
        aria-hidden="true"
      >
        <span
          v-for="(_, k) in round.cards"
          :key="k"
          class="h-2 rounded-full transition-all"
          :class="k === i ? 'w-6 bg-primary' : 'w-2 bg-accented'"
        />
      </div>
      <UButton
        :label="t('g.play.got')"
        size="xl"
        block
        data-testid="meet-next"
        @click="next"
      />
    </div>
  </div>
</template>
