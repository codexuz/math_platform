<script setup lang="ts">
/** Practice, as in the app: what is due for review, the words met so far, and on exam courses the exam's sections. */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
useSeoMeta({ title: () => t('g.practice.title'), robots: 'noindex' })
const { speak } = useSpeech()
const { exam: tools } = useStudentNav()

const { data: path } = await useFetch<PathView>('/api/path', { key: 'path', query: { lang: locale } })
const course = computed(() => path.value?.course)
const due = computed(() => path.value?.due ?? 0)
const language = computed(() => !!course.value && isTaughtLang(course.value.subject))
interface Word { key: string, label: string, emoji?: string, image?: string, sub?: string, meaning: string, say: Say, strength: number }
const { data: words } = await useAsyncData('path-words', async () => language.value
  ? (await useRequestFetch()<{ words: Word[] }>('/api/path/words', { query: { courseId: course.value!.id, lang: locale.value } })).words
  : [], { watch: [() => course.value?.id, locale] })
</script>

<template>
  <UDashboardPanel id="practice">
    <template #header>
      <StudentNavbar :title="t('g.practice.title')" />
    </template>
    <template #body>
      <div class="mx-auto w-full max-w-xl space-y-7">
        <h1 class="text-2xl font-extrabold text-highlighted lg:hidden">
          {{ t('g.practice.title') }}
        </h1>

        <section
          v-if="course && course.subject !== 'exam'"
          class="flex items-center gap-4 rounded-3xl bg-violet-soft p-5"
        >
          <div class="flex-1 space-y-1">
            <h2 class="text-xl font-extrabold leading-tight text-highlighted">
              {{ t(due ? 'g.practice.dueTitle' : 'g.practice.clear') }}
            </h2>
            <p class="text-toned">
              {{ due ? t('g.practice.dueSub', { n: due }) : t('g.practice.clearSub') }}
            </p>
            <UButton
              v-if="due"
              :label="t('g.practice.go')"
              :to="`/app/play/review?course=${course.id}`"
              size="lg"
              class="mt-3"
              data-testid="review"
            />
          </div>
          <img
            :src="due ? '/img/mascot-think.webp' : '/img/mascot-cheer.webp'"
            alt=""
            class="size-24 object-contain"
          >
        </section>

        <section
          v-if="language"
          class="space-y-3"
        >
          <h2 class="text-lg font-bold text-highlighted">
            {{ t('g.practice.words') }}
          </h2>
          <ul
            v-if="words?.length"
            class="divide-y divide-default overflow-hidden rounded-2xl border-2 border-accented"
          >
            <li
              v-for="w in words"
              :key="w.key"
            >
              <component
                :is="w.say.url ? 'button' : 'div'"
                :type="w.say.url ? 'button' : undefined"
                class="flex min-h-16 w-full items-center gap-3 px-4 py-2 text-start"
                :class="w.say.url ? 'hover:bg-elevated/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary active:bg-elevated' : ''"
                :aria-label="w.say.url ? `${w.label}, ${w.meaning}. ${t('g.play.listen')}` : undefined"
                :data-testid="`word-${w.key}`"
                @click="speak(w.say)"
              >
                <WordPicture
                  :image="w.image"
                  :emoji="w.emoji"
                  :class="w.image ? 'size-12' : 'text-3xl'"
                />
                <span class="flex-1">
                  <span class="block text-lg font-bold leading-tight text-highlighted">{{ w.label }} <span
                    v-if="w.sub"
                    class="text-sm font-normal text-primary"
                  >{{ w.sub }}</span></span>
                  <span class="block text-sm text-muted">{{ w.meaning }}</span>
                </span>
                <span
                  class="flex items-end gap-0.5"
                  role="img"
                  :aria-label="`${w.strength}/4`"
                ><span
                  v-for="n in 4"
                  :key="n"
                  class="w-1.5 rounded-full"
                  :class="n <= w.strength ? 'bg-correct' : 'bg-accented'"
                  :style="{ height: `${5 + n * 4}px` }"
                /></span>
                <UIcon
                  v-if="w.say.url"
                  name="i-lucide-volume-2"
                  class="size-5 text-primary"
                />
              </component>
            </li>
          </ul>
          <div
            v-else
            class="flex flex-col items-center gap-3 py-6 text-center text-muted"
          >
            <img
              src="/img/empty.webp"
              alt=""
              class="size-28 object-contain"
            >
            <p>{{ t('g.practice.noWords') }}</p>
          </div>
        </section>

        <section
          v-if="course?.subject === 'exam'"
          class="space-y-3"
        >
          <h2 class="text-lg font-bold text-highlighted">
            {{ t('g.map.schools') }}
          </h2>
          <ul class="grid grid-cols-2 gap-3">
            <li
              v-for="x in tools"
              :key="x.to"
            >
              <NuxtLink
                :to="x.to"
                class="tile flex min-h-16 items-center gap-3 px-4 py-3 font-bold text-highlighted focus-visible:outline-2 focus-visible:outline-primary"
              >
                <UIcon
                  :name="x.icon"
                  class="size-6 shrink-0 text-primary"
                />
                <span class="min-w-0 leading-tight wrap-break-word hyphens-auto">{{ x.label }}</span>
              </NuxtLink>
            </li>
          </ul>
        </section>
      </div>
    </template>
  </UDashboardPanel>
</template>
