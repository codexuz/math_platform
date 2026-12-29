<script setup lang="ts">
/** New words, one card at a time: the word, how it sounds, what it means and a sentence with it. */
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
  <div class="flex flex-1 flex-col justify-between gap-5">
    <div
      :key="i"
      class="game-in overflow-hidden rounded-2xl border border-default"
      data-testid="meet-card"
    >
      <div class="flex items-center gap-4 p-4 sm:p-5">
        <div class="min-w-0 flex-1">
          <p
            class="text-3xl font-bold leading-tight text-highlighted wrap-anywhere"
            :lang="card.say.lang"
          >
            {{ card.label }}
          </p>
          <p
            v-if="card.sub"
            class="mt-1 text-lg text-primary"
          >
            {{ card.sub }}
          </p>
        </div>
        <button
          v-if="card.say.url"
          type="button"
          class="grid size-13 shrink-0 place-items-center rounded-xl bg-primary text-inverted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:opacity-80"
          :aria-label="`${t('g.play.listen')}: ${card.label}`"
          @click="speak(card.say)"
        >
          <UIcon
            name="i-lucide-volume-2"
            class="size-6"
          />
        </button>
      </div>
      <div class="flex items-center gap-4 border-t border-default bg-elevated/50 p-4 sm:p-5">
        <WordPicture
          v-if="card.image || card.emoji"
          :image="card.image"
          :emoji="card.emoji"
          :class="card.image ? 'size-22 shrink-0 rounded-xl' : 'shrink-0 text-5xl leading-none'"
        />
        <div class="min-w-0">
          <p class="text-sm text-muted">
            {{ t('g.play.meaning') }}
          </p>
          <p class="text-xl font-semibold text-highlighted wrap-anywhere">
            {{ card.meaning }}
          </p>
        </div>
      </div>
      <div
        v-if="card.hint"
        class="border-t border-default bg-violet-soft p-4 sm:p-5"
        data-testid="meet-hint"
      >
        <p class="text-sm font-semibold text-primary">
          {{ t('hub.hint') }}
        </p>
        <p class="text-lg text-highlighted">
          {{ card.hint }}
        </p>
      </div>
      <div
        v-if="card.example"
        class="border-t border-default p-4 sm:p-5"
      >
        <p class="text-sm text-muted">
          {{ t('g.play.example') }}
        </p>
        <p
          class="text-lg font-medium text-highlighted"
          :lang="card.say.lang"
        >
          {{ card.example }}
        </p>
        <p
          v-if="card.exampleMeaning"
          class="text-muted"
        >
          {{ card.exampleMeaning }}
        </p>
      </div>
    </div>
    <div class="space-y-3">
      <p class="text-center text-sm text-muted tabular">
        {{ i + 1 }} / {{ round.cards.length }}
      </p>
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
