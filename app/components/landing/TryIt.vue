<script setup lang="ts">
import type { PublicQuestion } from '~/components/QuestionCard.vue'

const { t, locale } = useI18n()
const { data: questions } = await useFetch<PublicQuestion[]>('/api/demo/questions', { query: { lang: locale }, key: 'try-questions', watch: [locale] })
const idx = ref(0)
const mood = ref<'think' | 'cheer' | 'happy'>('think')
const q = computed(() => questions.value?.[idx.value % (questions.value?.length || 1)])
const next = () => { idx.value++; mood.value = 'think' }
</script>

<template>
  <section class="relative overflow-hidden bg-dodger-50 py-20 sm:py-24">
    <div
      class="absolute inset-0 [background-image:linear-gradient(rgb(30_144_255/0.08)_1px,transparent_1px),linear-gradient(90deg,rgb(30_144_255/0.08)_1px,transparent_1px)] [background-size:28px_28px]"
      aria-hidden="true"
    />
    <div class="relative mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
      <div class="text-center lg:text-left">
        <PikoMascot
          :mood="mood"
          :size="120"
          class="mx-auto lg:mx-0"
        />
        <h2 class="display mt-4 text-3xl text-ink sm:text-5xl">
          {{ t('try.title') }}
        </h2>
        <p class="mt-4 text-lg text-slate-600">
          {{ t('try.subtitle') }}
        </p>
        <div class="mt-6 flex flex-wrap justify-center gap-2 lg:justify-start">
          <button
            v-for="(qq, i) in questions || []"
            :key="qq.id"
            type="button"
            class="rounded-full px-3 py-1.5 text-sm font-bold transition"
            :class="i === idx % (questions?.length || 1) ? 'bg-dodger-600 text-white' : 'bg-white text-ink ring-1 ring-slate-200 hover:ring-dodger-300'"
            @click="idx = i; mood = 'think'"
          >
            {{ qq.topic }}
          </button>
        </div>
      </div>
      <div
        class="rounded-[2rem] bg-white p-5 shadow-[0_30px_60px_-30px_rgb(15_37_71/0.35)] ring-1 ring-slate-100 sm:p-8"
        data-testid="try-card"
      >
        <QuestionCard
          v-if="q"
          :question="q"
          @checked="ok => mood = ok ? 'cheer' : 'happy'"
        >
          <template #actions="{ given, result, check, busy }">
            <div class="flex justify-end gap-2">
              <button
                v-if="!result"
                type="button"
                class="btn-press inline-flex items-center gap-2 rounded-2xl bg-dodger-600 px-6 py-3 font-extrabold text-white disabled:opacity-50"
                :disabled="!given || busy"
                data-testid="check"
                @click="check()"
              >
                {{ t('try.check') }}
              </button>
              <button
                v-else
                type="button"
                class="btn-press inline-flex items-center gap-2 rounded-2xl bg-sun-400 px-6 py-3 font-extrabold text-ink [--edge:var(--color-sun-600)]"
                data-testid="next"
                @click="next"
              >
                {{ t('try.next') }} <UIcon
                  name="i-lucide-arrow-right"
                  class="size-5"
                />
              </button>
            </div>
          </template>
        </QuestionCard>
      </div>
    </div>
  </section>
</template>
