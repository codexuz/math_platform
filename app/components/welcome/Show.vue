<script setup lang="ts">
/**
 * The three welcome pages: Böta on a white card with a small exercise to try, and what it stands for
 * under it. Beside the login on wide screens (`beside`: dots and an arrow); on phones a screen of its
 * own with a big button and the way in for those who have an account. Nothing here needs an answer.
 */
const props = defineProps<{ beside?: boolean }>()
const emit = defineEmits<{ done: [] }>()
const { t, locale } = useI18n()

const at = ref(0)
const page = computed(() => WELCOME[at.value]!)
const solved = reactive<Record<WelcomeKey, boolean>>({ sum: false, word: false, chest: false })
const wrong = ref<string | null>(null)
const word = computed(() => welcomeWord(locale.value))
const ART: Record<WelcomeKey, string> = { sum: '/img/game/mascot-wave.webp', word: '/img/prep/mascot-read.webp', chest: '/img/prep/mascot-flag.webp' }
const last = computed(() => at.value === WELCOME.length - 1)

let back: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(back))
function pick(v: string | number, answer: string | number) {
  if (solved[page.value]) return
  clearTimeout(back)
  if (v === answer) {
    wrong.value = null
    solved[page.value] = true
    return
  }
  wrong.value = String(v)
  back = setTimeout(() => { wrong.value = null }, 900)
}
function go(i: number) {
  if (i >= WELCOME.length) return emit('done')
  wrong.value = null
  at.value = i
}
const state = (v: string | number, answer: string | number) => (solved[page.value] && v === answer ? 'tile-ok' : wrong.value === String(v) ? 'tile-bad' : '')
/** What Böta says over the card: the question, then how it went. */
const says = computed(() => (solved[page.value] ? (page.value === 'chest' ? t('g.welcome.opened') : t('fb.praise1')) : wrong.value ? t('g.welcome.wrong') : t(`g.welcome.${page.value}.ask`)))
</script>

<template>
  <section
    class="game flex w-full max-w-md flex-col"
    :class="props.beside ? '' : 'flex-1'"
    :aria-label="t('g.welcome.page', { n: at + 1, total: WELCOME.length })"
    data-testid="welcome"
  >
    <div class="my-auto">
      <div class="flex items-end gap-1 ps-3">
        <img
          :src="solved[page] ? '/img/mascot-cheer.webp' : ART[page]"
          alt=""
          width="112"
          height="112"
          class="relative z-10 -mb-3 size-28 short:size-20 shrink-0 origin-bottom object-contain"
          :class="page === 'chest' && !solved.chest ? 'scale-125' : ''"
        >
        <p
          class="relative mb-10 rounded-2xl short:mb-5 bg-white px-4 py-2.5 font-bold text-ink"
          aria-live="polite"
          data-testid="welcome-says"
        >
          <span
            aria-hidden="true"
            class="absolute -start-1.5 bottom-3 size-3 rotate-45 rounded-[3px] bg-white"
          />
          <span class="relative">{{ says }}</span>
        </p>
      </div>

      <div class="flex h-66 flex-col items-center justify-center gap-6 rounded-3xl bg-default p-5 short:h-52 short:gap-4 short:p-3 shadow-[0_24px_48px_-20px_rgb(20_5_60/0.55)]">
        <template v-if="page === 'sum'">
          <p class="text-3xl font-extrabold text-highlighted tabular">
            {{ WELCOME_SUM.have }} + <span :class="solved.sum ? 'text-success' : 'text-primary'">{{ solved.sum ? WELCOME_SUM.answer : '?' }}</span> = {{ WELCOME_SUM.all }}
          </p>
          <div
            aria-hidden="true"
            class="grid grid-cols-8 gap-1.5"
          >
            <span
              v-for="n in WELCOME_SUM.all"
              :key="n"
              class="size-7 rounded-lg sm:size-8"
              :class="n <= WELCOME_SUM.have ? 'bg-primary-500' : solved.sum ? 'game-star bg-success-500' : 'border-2 border-dashed border-primary/40'"
              :style="{ '--at': `${(n - WELCOME_SUM.have - 1) * 90}ms` }"
            />
          </div>
          <div class="flex gap-3">
            <button
              v-for="n in WELCOME_SUM.picks"
              :key="n"
              type="button"
              :class="['tile size-16 text-2xl font-extrabold text-highlighted focus-visible:outline-2 focus-visible:outline-primary', state(n, WELCOME_SUM.answer)]"
              :disabled="solved.sum"
              :data-testid="`welcome-pick-${n}`"
              @click="pick(n, WELCOME_SUM.answer)"
            >
              {{ n }}
            </button>
          </div>
        </template>

        <template v-else-if="page === 'word'">
          <p
            class="text-3xl font-extrabold text-highlighted"
            :lang="word.lang"
          >
            {{ word.word }}
          </p>
          <div class="w-full max-w-72 space-y-2">
            <button
              v-for="(e, i) in word.picks"
              :key="e"
              type="button"
              :class="['tile flex min-h-11 w-full items-center px-4 text-lg font-semibold text-highlighted focus-visible:outline-2 focus-visible:outline-primary', state(e, word.answer)]"
              :disabled="solved.word"
              :data-testid="`welcome-pick-${i + 1}`"
              @click="pick(e, word.answer)"
            >
              {{ e }}
            </button>
          </div>
        </template>

        <template v-else>
          <div
            aria-hidden="true"
            class="flex items-center"
          >
            <PathBlock
              v-for="n in 3"
              :key="n"
              tone="done"
              icon="i-lucide-check"
              class="-mx-2 scale-75 short:-my-2"
            />
          </div>
          <button
            type="button"
            class="relative -mt-3 rounded-2xl short:-mt-5 px-4 pb-1 pt-3 focus-visible:outline-2 focus-visible:outline-primary"
            :class="solved.chest ? '' : 'transition-transform hover:-translate-y-0.5 active:translate-y-0.5'"
            :disabled="solved.chest"
            :aria-label="t('g.welcome.chest.ask')"
            data-testid="welcome-chest"
            @click="solved.chest = true"
          >
            <PathChest
              :state="solved.chest ? 'taken' : 'ready'"
              :size="112"
            />
            <img
              v-for="(c, i) in solved.chest ? ['-start-4 top-0', 'start-14 -top-5', '-end-4 top-1'] : []"
              :key="i"
              src="/img/game/coin.webp"
              alt=""
              class="game-star absolute size-10"
              :class="c"
              :style="{ '--at': `${i * 90}ms` }"
            >
          </button>
        </template>
      </div>

      <h2 class="mt-7 text-2xl font-semibold short:mt-4 text-balance text-white sm:text-3xl">
        {{ t(`g.welcome.${page}.title`) }}
      </h2>
      <p class="mt-2 min-h-12 short:mt-1 text-pretty text-white/90">
        {{ t(`g.welcome.${page}.text`) }}
      </p>
    </div>

    <div
      class="flex items-center"
      :class="props.beside ? 'mt-5' : 'mt-4 justify-center short:mt-1'"
    >
      <button
        v-for="(w, i) in WELCOME"
        :key="w"
        type="button"
        class="grid h-8 place-items-center rounded-full px-2 focus-visible:outline-2 focus-visible:outline-white"
        :class="props.beside && !i ? '-ms-2' : ''"
        :aria-label="t('g.welcome.page', { n: i + 1, total: WELCOME.length })"
        :aria-current="i === at ? 'step' : undefined"
        :data-testid="`welcome-dot-${i + 1}`"
        @click="go(i)"
      >
        <span
          class="block h-2 rounded-full transition-[width,background-color] duration-200"
          :class="i === at ? 'w-6 bg-white' : 'w-2 bg-white/45'"
        />
      </button>
      <UButton
        v-if="props.beside"
        icon="i-lucide-arrow-right"
        variant="ghost"
        color="neutral"
        class="ms-2 rounded-full bg-white/15 text-white hover:bg-white/25"
        :aria-label="t('g.welcome.next')"
        data-testid="welcome-next"
        @click="go((at + 1) % WELCOME.length)"
      />
    </div>
    <div
      v-if="!props.beside"
      class="mt-4 space-y-2 short:mt-1 short:space-y-1"
    >
      <UButton
        :label="last ? t('g.welcome.start') : t('g.welcome.next')"
        size="xl"
        color="neutral"
        variant="outline"
        block
        class="min-h-13 text-primary-700 hover:bg-white dark:bg-white dark:text-primary-700"
        data-testid="welcome-go"
        @click="go(at + 1)"
      />
      <UButton
        :label="t('g.welcome.have')"
        size="xl"
        variant="ghost"
        color="neutral"
        block
        class="text-white hover:bg-white/10"
        data-testid="welcome-have"
        @click="emit('done')"
      />
    </div>
  </section>
</template>
