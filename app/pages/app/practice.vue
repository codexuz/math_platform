<script setup lang="ts">
import type { PublicQuestion } from '~/components/QuestionCard.vue'

/** A short practice session, Duolingo-style: one task at a time, a progress bar, check and continue. */
definePageMeta({ layout: false })
const { t, locale } = useI18n()
const { goal } = useGoal()
useSeoMeta({ title: () => t('prac.title'), robots: 'noindex' })

const { data: all } = await useFetch<PublicQuestion[]>('/api/demo/questions', { query: { lang: locale }, key: 'practice-questions', watch: [locale] })
const questions = computed(() => {
  const list = all.value ?? []
  const kids = goal.value.exam === 'kids'
  return list.filter(q => kids ? q.exam === 'kids' || q.id === 'frac-1' : q.exam !== 'kids')
})
const idx = ref(0)
const right = ref(0)
const checked = ref<boolean | null>(null)
const finished = ref(false)
const q = computed(() => questions.value[idx.value])
const progress = computed(() => questions.value.length ? ((idx.value + (checked.value !== null ? 1 : 0)) / questions.value.length) * 100 : 0)

function onChecked(ok: boolean) {
  checked.value = ok
  if (ok) right.value++
}
function next() {
  if (idx.value + 1 >= questions.value.length) { finished.value = true; return }
  idx.value++
  checked.value = null
}
function again() { idx.value = 0; right.value = 0; checked.value = null; finished.value = false }
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-white text-ink">
    <header class="mx-auto flex w-full max-w-3xl items-center gap-4 px-4 pt-5 sm:px-6">
      <UButton
        to="/app"
        icon="i-lucide-x"
        variant="ghost"
        color="neutral"
        size="lg"
        :aria-label="t('common.close')"
      />
      <div
        class="h-4 flex-1 overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        :aria-valuenow="Math.round(progress)"
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div
          class="relative h-full rounded-full bg-correct transition-all duration-500"
          :style="{ width: `${progress}%` }"
        >
          <span class="absolute inset-x-2 top-1 h-1 rounded-full bg-white/35" />
        </div>
      </div>
      <span class="tabular shrink-0 text-sm font-extrabold text-slate-500">{{ t('prac.of', { n: Math.min(idx + 1, questions.length), total: questions.length }) }}</span>
    </header>

    <main class="mx-auto w-full max-w-2xl flex-1 px-4 pb-40 pt-8 sm:px-6 sm:pt-12">
      <div
        v-if="finished"
        class="pt-6 text-center"
        data-testid="done"
      >
        <span class="mx-auto grid size-40 place-items-center rounded-full bg-sun-100"><PikoMascot
          mood="cheer"
          :size="124"
        /></span>
        <h1 class="display mt-6 text-4xl">
          {{ t('prac.done') }}
        </h1>
        <p class="mt-2 text-lg font-semibold text-slate-600">
          {{ t('prac.score', { right, total: questions.length }) }}
        </p>
        <div class="mx-auto mt-6 grid max-w-sm grid-cols-2 gap-3">
          <div class="rounded-2xl border-2 border-xp/60 p-3">
            <p class="text-xs font-extrabold uppercase text-[#a87700]">
              XP
            </p>
            <p class="tabular text-2xl font-black">
              +{{ right * 5 }}
            </p>
          </div>
          <div class="rounded-2xl border-2 border-correct/50 p-3">
            <p class="text-xs font-extrabold uppercase text-[#178a42]">
              {{ t('app.accuracy') }}
            </p>
            <p class="tabular text-2xl font-black">
              {{ Math.round((right / Math.max(1, questions.length)) * 100) }}%
            </p>
          </div>
        </div>
        <div class="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            class="btn-press rounded-2xl bg-dodger-600 px-6 py-3.5 font-extrabold text-white"
            @click="again"
          >
            {{ t('prac.again') }}
          </button>
          <NuxtLink
            to="/app"
            class="rounded-2xl px-6 py-3.5 font-bold ring-2 ring-slate-200 hover:bg-slate-50"
          >
            {{ t('prac.home') }}
          </NuxtLink>
        </div>
      </div>

      <QuestionCard
        v-else-if="q"
        :key="q.id"
        :question="q"
        @checked="onChecked"
      >
        <template #actions="{ given, result, check, busy }">
          <div
            class="fixed inset-x-0 bottom-0 border-t-2 pb-[env(safe-area-inset-bottom)] transition-colors"
            :class="result ? (result.correct ? 'border-transparent bg-[#d7ffb8]' : 'border-transparent bg-[#ffdfe0]') : 'border-slate-100 bg-white'"
          >
            <div class="mx-auto flex max-w-2xl items-center gap-3 px-4 py-4 sm:px-6 sm:py-5">
              <p
                v-if="result"
                class="flex items-center gap-2 text-xl font-extrabold"
                :class="result.correct ? 'text-[#178a42]' : 'text-[#c23332]'"
              >
                <span class="grid size-10 place-items-center rounded-full bg-white"><UIcon
                  :name="result.correct ? 'i-lucide-check' : 'i-lucide-x'"
                  class="size-6"
                /></span>
                {{ result.correct ? t('prac.correct') : t('prac.wrong') }}
              </p>
              <button
                v-if="!result"
                type="button"
                class="btn-press ml-auto w-full rounded-2xl bg-correct px-8 py-3.5 text-lg font-extrabold text-white disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none sm:w-auto [--edge:#178a42]"
                :disabled="!given || busy"
                data-testid="prac-check"
                @click="check()"
              >
                {{ t('prac.check') }}
              </button>
              <button
                v-else
                type="button"
                class="btn-press ml-auto rounded-2xl px-8 py-3.5 text-lg font-extrabold text-white"
                :class="result.correct ? 'bg-correct [--edge:#178a42]' : 'bg-wrong [--edge:#c23332]'"
                data-testid="prac-next"
                @click="next"
              >
                {{ idx + 1 >= questions.length ? t('prac.finish') : t('prac.next') }}
              </button>
            </div>
          </div>
        </template>
      </QuestionCard>
    </main>
  </div>
</template>
