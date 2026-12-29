<script setup lang="ts">
/** The words of a lesson: a small dictionary to read and hear, the same words as cards to turn over, and practice with them. */
definePageMeta({ layout: false, middleware: 'auth' })
const { t, locale } = useI18n()
const id = Number(useRoute().params.id)
const { data, error } = await useFetch<{ lesson: { id: number, title: string }, words: WordCard[] }>(`/api/lessons/${id}/words`, { query: { lang: locale } })
if (error.value) throw createError({ statusCode: error.value.statusCode ?? 404, statusMessage: 'Not found', fatal: true })
useSeoMeta({ title: () => t('hub.vocabulary'), robots: 'noindex' })
useHead({ bodyAttrs: { class: 'game' } })
const words = computed(() => data.value?.words ?? [])
const { speak, hush } = useSpeech()
const { note } = useSettled()
onMounted(async () => {
  if (words.value.length) note(await $fetch<Settled>(`/api/lessons/${id}/progress`, { method: 'POST', body: { words: true } }).catch(() => null))
})
onBeforeUnmount(hush)

const view = ref<'list' | 'cards'>('list')
const at = ref(0)
const turned = ref(false)
const card = computed(() => words.value[at.value])
function go(d: -1 | 1) {
  at.value = (at.value + d + words.value.length) % words.value.length
  turned.value = false
  speak(card.value?.say)
}
</script>

<template>
  <LessonPage
    :title="t('hub.vocabulary')"
    :back="`/app/lesson/${id}`"
  >
    <template #right>
      <span class="shrink-0 pe-2 text-sm font-semibold text-muted">{{ t('hub.nWords', { n: words.length }) }}</span>
    </template>
    <div
      class="mb-3 grid grid-cols-2 gap-1 rounded-xl bg-elevated p-1"
      role="tablist"
    >
      <button
        v-for="v in (['list', 'cards'] as const)"
        :key="v"
        type="button"
        role="tab"
        :aria-selected="view === v"
        class="min-h-11 rounded-lg px-3 font-bold focus-visible:outline-2 focus-visible:outline-primary"
        :class="view === v ? 'bg-default text-primary shadow-xs' : 'text-muted'"
        :data-testid="`view-${v}`"
        @click="view = v"
      >
        {{ t(`hub.${v}`) }}
      </button>
    </div>

    <div
      v-if="view === 'list'"
      class="divide-y-2 divide-accented"
      data-testid="words"
    >
      <WordRow
        v-for="w in words"
        :key="w.key"
        :word="w"
      />
    </div>

    <div
      v-else-if="card"
      class="space-y-5 pt-3"
    >
      <button
        type="button"
        class="tile flex min-h-90 w-full flex-col items-center justify-center gap-4 p-6 text-center focus-visible:outline-3 focus-visible:outline-primary"
        :aria-label="turned ? t('hub.flipBack') : t('hub.flip')"
        data-testid="card"
        @click="turned = !turned"
      >
        <template v-if="!turned">
          <WordPicture
            v-if="card.image || card.emoji"
            :image="card.image"
            :emoji="card.emoji"
            :class="card.image ? 'size-44 rounded-2xl' : 'text-8xl'"
          />
          <span
            class="text-3xl font-extrabold text-highlighted"
            :lang="card.say.lang"
          >{{ card.text }}</span>
          <span
            v-if="card.sub"
            class="text-lg text-muted"
          >{{ card.sub }}</span>
        </template>
        <template v-else>
          <span class="text-3xl font-extrabold text-primary">{{ card.meaning }}</span>
          <span
            v-if="card.example"
            class="text-lg text-highlighted"
            :lang="card.say.lang"
          >{{ card.example }}</span>
          <span
            v-if="card.exampleMeaning"
            class="text-muted"
          >{{ card.exampleMeaning }}</span>
          <span
            v-if="card.hint"
            class="rounded-xl bg-violet-soft px-4 py-3 text-highlighted"
          ><span class="font-semibold text-primary">{{ t('hub.hint') }}:</span> {{ card.hint }}</span>
        </template>
        <span class="mt-auto text-sm text-muted">{{ turned ? t('hub.flipBack') : t('hub.flip') }}</span>
      </button>
      <div class="flex items-center justify-between">
        <UButton
          icon="i-lucide-arrow-left"
          color="neutral"
          variant="outline"
          size="xl"
          :aria-label="t('player.prev')"
          @click="go(-1)"
        />
        <div class="flex items-center gap-3">
          <button
            v-if="card.say.url"
            type="button"
            class="grid size-12 place-items-center rounded-full bg-violet-soft text-primary focus-visible:outline-2 focus-visible:outline-primary active:opacity-70"
            :aria-label="t('g.play.listen')"
            @click="speak(card.say)"
          >
            <UIcon
              name="i-lucide-volume-2"
              class="size-6"
            />
          </button>
          <span class="font-bold text-muted tabular">{{ t('hub.cardOf', { n: at + 1, total: words.length }) }}</span>
        </div>
        <UButton
          icon="i-lucide-arrow-right"
          color="neutral"
          variant="outline"
          size="xl"
          :aria-label="t('player.next')"
          data-testid="card-next"
          @click="go(1)"
        />
      </div>
    </div>

    <template
      v-if="words.length > 1"
      #foot
    >
      <UButton
        :label="t('hub.play')"
        icon="i-lucide-dumbbell"
        :to="`/app/play/words?id=${id}`"
        size="xl"
        block
        data-testid="play-words"
      />
    </template>
  </LessonPage>
</template>
