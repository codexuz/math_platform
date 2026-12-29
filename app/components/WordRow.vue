<script setup lang="ts">
/** A word of the lesson as a dictionary has it: picture, how it sounds, what it means and how it is used. */
defineProps<{ word: WordCard }>()
const { t } = useI18n()
const { speak } = useSpeech()
</script>

<template>
  <article
    class="flex gap-4 py-4"
    :data-testid="`word-${word.key}`"
  >
    <WordPicture
      v-if="word.image || word.emoji"
      :image="word.image"
      :emoji="word.emoji"
      class="shrink-0"
      :class="word.image ? 'size-18 rounded-xl sm:size-20' : 'grid size-18 place-items-center rounded-xl bg-elevated text-4xl sm:size-20'"
    />
    <div class="min-w-0 flex-1">
      <h3 class="flex flex-wrap items-baseline gap-x-2.5">
        <span
          class="text-lg font-extrabold text-highlighted"
          :lang="word.say.lang"
        >{{ word.text }}</span>
        <span
          v-if="word.sub"
          class="text-muted"
        >{{ word.sub }}</span>
        <span
          v-if="word.part"
          class="text-sm text-muted italic"
        >{{ t(`hub.part.${word.part}`) }}</span>
      </h3>
      <p class="font-semibold text-primary">
        {{ word.meaning }}
      </p>
      <p
        v-if="word.example"
        class="mt-1.5 text-highlighted"
        :lang="word.say.lang"
      >
        {{ word.example }}
      </p>
      <p
        v-if="word.exampleMeaning"
        class="text-sm text-muted"
      >
        {{ word.exampleMeaning }}
      </p>
      <p
        v-if="word.related"
        class="mt-1.5 text-sm text-toned"
      >
        <span class="font-semibold">{{ t('hub.related') }}:</span> <span :lang="word.say.lang">{{ word.related }}</span>
      </p>
      <p
        v-if="word.hint"
        class="mt-2 rounded-lg bg-violet-soft px-3 py-2 text-highlighted"
        data-testid="hint"
      >
        <span class="font-semibold text-primary">{{ t('hub.hint') }}:</span> {{ word.hint }}
      </p>
    </div>
    <button
      v-if="word.say.url"
      type="button"
      class="grid size-12 shrink-0 place-items-center rounded-full bg-violet-soft text-primary focus-visible:outline-2 focus-visible:outline-primary active:opacity-70"
      :aria-label="`${t('g.play.listen')}: ${word.text}`"
      @click="speak(word.say)"
    >
      <UIcon
        name="i-lucide-volume-2"
        class="size-6"
      />
    </button>
  </article>
</template>
