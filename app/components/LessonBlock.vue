<script setup lang="ts">
/** What is in one block of a lecture, as learners meet it: on the lesson page, and in the builder. */
const props = defineProps<{ block: LessonBlockView, /** Where the video was left. */ start?: number }>()
const emit = defineEmits<{ progress: [at: number] }>()
const { t } = useI18n()
const { speak, hush } = useSpeech()
onBeforeUnmount(hush)
const player = useTemplateRef<{ seek: (at: number) => void }>('player')
defineExpose({ seek: (at: number) => player.value?.seek(at) })
</script>

<template>
  <LessonVideo
    v-if="block.kind === 'video'"
    ref="player"
    :video="block.video"
    :start="props.start ?? 0"
    @progress="at => emit('progress', at)"
  />

  <MathText
    v-else-if="block.kind === 'text'"
    :text="block.body"
    class="text-[0.95rem]"
  />

  <figure
    v-else-if="block.kind === 'image'"
    class="space-y-2"
  >
    <img
      :src="block.url"
      :alt="block.caption ?? ''"
      loading="lazy"
      class="mx-auto max-h-[70dvh] rounded-xl"
    >
    <figcaption
      v-if="block.caption"
      class="text-center text-sm text-muted"
    >
      {{ block.caption }}
    </figcaption>
  </figure>

  <div
    v-else-if="block.kind === 'audio'"
    class="space-y-3"
  >
    <audio
      :src="block.url"
      controls
      preload="metadata"
      class="w-full"
      :aria-label="block.title ?? t('les.step.audio')"
    />
    <details
      v-if="block.transcript"
      class="group rounded-xl bg-elevated/60 px-4 py-3"
    >
      <summary class="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-highlighted">
        <UIcon
          name="i-lucide-chevron-down"
          class="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none"
        />{{ t('les.transcript') }}
      </summary>
      <p class="mt-3 text-[0.95rem] whitespace-pre-line text-toned">
        {{ block.transcript }}
      </p>
    </details>
  </div>

  <ul
    v-else-if="block.kind === 'words'"
    class="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3"
  >
    <li
      v-for="w in block.words"
      :key="w.key"
    >
      <component
        :is="w.say.url ? 'button' : 'div'"
        :type="w.say.url ? 'button' : undefined"
        class="flex h-full w-full flex-col items-center gap-0.5 rounded-xl border border-default bg-elevated/40 px-2 pt-4 pb-3 text-center"
        :class="w.say.url ? 'transition-colors hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-primary' : ''"
        @click="speak(w.say)"
      >
        <WordPicture
          :image="w.image"
          :emoji="w.emoji"
          :class="w.image ? 'mb-2 aspect-square w-full max-w-28' : 'mb-1.5 text-4xl'"
        />
        <span
          class="flex items-center gap-1 font-bold text-highlighted"
          :lang="w.say.lang"
        >{{ w.text }}<UIcon
          v-if="w.say.url"
          name="i-lucide-volume-2"
          class="size-4 shrink-0 text-primary"
        /></span>
        <span
          v-if="w.sub"
          class="text-xs text-muted"
        >{{ w.sub }}</span>
        <span class="text-sm text-toned">{{ w.meaning }}</span>
      </component>
    </li>
  </ul>

  <div
    v-else-if="block.kind === 'embed'"
    class="space-y-2"
  >
    <iframe
      :src="block.url"
      :title="block.title ?? t('les.step.embed')"
      loading="lazy"
      allow="fullscreen"
      sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation"
      referrerpolicy="strict-origin-when-cross-origin"
      class="aspect-4/3 max-h-[80dvh] w-full rounded-xl border border-default bg-white"
      :data-testid="`embed-${block.id}`"
    />
    <p
      v-if="block.title"
      class="text-center text-sm text-muted"
    >
      {{ block.title }}
    </p>
  </div>

  <div
    v-else
    class="flex items-center gap-4 rounded-xl bg-elevated/60 p-3"
  >
    <span class="grid size-11 shrink-0 place-items-center rounded-xl bg-error/10 text-error">
      <UIcon
        :name="block.mime === 'application/pdf' ? 'i-lucide-file-text' : 'i-lucide-file'"
        class="size-6"
      />
    </span>
    <div class="min-w-0 flex-1">
      <p class="truncate font-semibold text-highlighted">
        {{ block.name }}
      </p>
      <p
        v-if="block.size"
        class="text-xs text-muted"
      >
        {{ formatBytes(block.size) }}
      </p>
    </div>
    <template v-if="block.url">
      <UButton
        v-if="block.mime === 'application/pdf'"
        :label="t('les.open')"
        icon="i-lucide-external-link"
        :to="block.url"
        target="_blank"
        color="neutral"
        variant="outline"
        class="max-sm:hidden"
      />
      <UButton
        :label="t('les.download')"
        icon="i-lucide-download"
        :to="`${block.url}?download`"
        external
        download
        color="neutral"
        variant="soft"
        :data-testid="`download-${block.id}`"
      />
    </template>
  </div>
</template>
