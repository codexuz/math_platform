<script setup lang="ts">
/** What a round asks about, over its answers: a recording to play, or a card with a word, a sentence or an expression. */
import { holeAnswer } from '#shared/look'

const props = defineProps<{ round: Round, done: { right: boolean } | null }>()
const { t } = useI18n()
const { speak, playing } = useSpeech()
const listen = computed(() => 'audio' in props.round && !!props.round.audio)
/** The word on the card can be heard; one that would give the answer away only once it is answered. */
const heard = computed(() => (props.round.say?.url ? props.round.say : props.done && props.round.said?.url ? props.round.said : null))
const BARS = [9, 16, 26, 14, 30, 20, 34, 18, 28, 12, 24, 32, 15, 22, 10, 27, 17, 8]
</script>

<template>
  <div
    v-if="listen"
    class="flex items-center gap-4 rounded-2xl border border-default bg-elevated/60 p-3"
    data-testid="audio"
  >
    <button
      type="button"
      class="grid size-14 shrink-0 place-items-center rounded-xl bg-primary text-inverted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:opacity-80"
      :aria-label="t('g.play.listen')"
      data-testid="listen"
      @click="speak(round.say)"
    >
      <UIcon
        name="i-lucide-volume-2"
        class="size-7"
      />
    </button>
    <span
      aria-hidden="true"
      class="flex h-9 flex-1 items-center gap-1 overflow-hidden"
    >
      <span
        v-for="(h, i) in BARS"
        :key="i"
        class="w-1 shrink-0 rounded-full transition-colors duration-300"
        :class="playing ? 'bg-primary' : 'bg-accented'"
        :style="{ height: `${h}px`, transitionDelay: `${i * 25}ms` }"
      />
    </span>
    <UButton
      :label="t('g.play.slow')"
      color="neutral"
      variant="outline"
      size="sm"
      data-testid="listen-slow"
      @click="speak(round.say, 0.7)"
    />
  </div>
  <div
    v-else-if="round.show"
    class="relative flex min-h-28 items-center justify-center rounded-2xl border border-default bg-elevated/60 py-5"
    :class="heard ? 'px-16' : 'px-5'"
    data-testid="prompt"
  >
    <button
      v-if="heard"
      type="button"
      class="absolute start-3 top-3 grid size-11 place-items-center rounded-xl bg-violet-soft text-primary focus-visible:outline-2 focus-visible:outline-primary active:opacity-70"
      :aria-label="t('g.play.listen')"
      @click="speak(heard)"
    >
      <UIcon
        name="i-lucide-volume-2"
        class="size-5.5"
      />
    </button>
    <GameCard
      :face="round.show"
      :fill="done ? holeAnswer(round) : null"
      size="lg"
    />
  </div>
</template>
