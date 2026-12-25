<script setup lang="ts">
/** What an exercise holds, to read through: its words, sentences, pairs, groups or numbers. */
defineProps<{ activity: Activity, /** The words of word practice, in their order. */ words?: Pick<Word, 'image' | 'emoji' | 'forms' | 'notes'>[], lang?: TaughtLang, show?: Lang3 }>()
const text = (t: Localized, l: Lang3 = 'uz') => t[l] || t.uz
</script>

<template>
  <div class="space-y-3 text-sm">
    <ul
      v-if="activity.type === 'words' && lang"
      class="flex flex-wrap gap-1.5"
    >
      <li
        v-for="(w, i) in words"
        :key="i"
        class="flex items-center gap-1.5 rounded-lg bg-elevated/70 px-2.5 py-1.5"
      >
        <WordPicture
          :image="w.image"
          :emoji="w.emoji"
          class="size-6 text-base"
        /><span
          class="font-medium text-highlighted"
          :lang="lang"
        >{{ wordText(w, lang) }}</span><span class="text-muted">{{ text(w.forms, show) }}</span>
      </li>
    </ul>
    <ul
      v-if="activity.type === 'sentences'"
      class="space-y-1.5"
    >
      <li
        v-for="(s, k) in activity.items"
        :key="k"
      >
        <span
          class="font-medium text-highlighted"
          :lang="lang"
        >{{ s.text }}</span> <span class="text-muted">{{ text(s.meaning, show) }}</span>
      </li>
    </ul>
    <ul
      v-else-if="activity.type === 'match'"
      class="grid gap-x-6 gap-y-1.5 sm:grid-cols-2"
    >
      <li
        v-for="(p, k) in activity.items"
        :key="k"
        class="flex items-baseline gap-2"
      >
        <span class="max-w-1/2 shrink-0 font-medium text-highlighted">{{ p.emoji }} {{ text(p.left, show) }}</span>
        <UIcon
          name="i-lucide-arrow-right"
          class="size-3.5 shrink-0 self-center text-dimmed"
        />
        <span>{{ text(p.right, show) }}</span>
      </li>
    </ul>
    <div
      v-else-if="activity.type === 'groups'"
      class="grid gap-3 sm:grid-cols-3"
    >
      <div
        v-for="(g, k) in activity.groups"
        :key="k"
        class="rounded-xl bg-elevated/60 p-3"
      >
        <p class="mb-1 font-semibold text-highlighted">
          {{ text(g.name, show) }}
        </p>
        <p>{{ g.items.map(x => text(x, show)).join(', ') }}</p>
      </div>
    </div>
    <p
      v-else
      class="text-muted"
    >
      {{ activityLine(activity) }}
    </p>
  </div>
</template>
