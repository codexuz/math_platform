<script setup lang="ts">
/** The student's profile: totals, achievements with their levels, and links to analytics and settings. */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
useSeoMeta({ title: () => t('nav2.profile'), robots: 'noindex' })

interface Badge { id: number, metric: BadgeKey, icon: string, color: BadgeColor, name: Localized, hint: Localized | null, steps: number[], value: number, level: number, next: number | null }
interface Profile { name: string, joined: string, xp: number, streak: number, bestStreak: number, coins: number, mastered: number, lessons: number, badges: Badge[] }
const { data } = await useFetch<Profile>('/api/profile', { key: 'profile' })
const sfx = useSfx()

const stats = computed(() => data.value
  ? [
      { key: 'streak', icon: 'i-lucide-flame', tone: 'tone-orange', color: 'text-flame', value: data.value.streak, label: t('profile.streak') },
      { key: 'xp', icon: 'i-lucide-zap', tone: 'tone-sun', color: 'text-xp', value: data.value.xp, label: t('profile.xp') },
      { key: 'mastered', icon: 'i-lucide-book-open-check', tone: 'tone-grass', color: 'text-success', value: data.value.mastered, label: t('profile.mastered') },
      { key: 'coins', tone: 'tone-sky', img: '/img/game/coin.webp', value: data.value.coins, label: t('profile.coins') }
    ]
  : [])

/** What to do for the next level: the admin's hint with the step filled in, or the built-in one. */
const hintOf = (b: Badge) => b.next === null
  ? t('badge.max')
  : b.hint ? fillN(pickLang(b.hint, locale.value) || b.hint.uz, b.next) : t(`badge.${b.metric}.next`, { n: b.next })
</script>

<template>
  <UDashboardPanel id="profile">
    <template #header>
      <StudentNavbar :title="t('nav2.profile')" />
    </template>
    <template #body>
      <div
        v-if="data"
        class="mx-auto w-full max-w-3xl space-y-8"
      >
        <UCard :ui="{ body: 'flex items-center gap-4 sm:gap-6' }">
          <UAvatar
            :alt="data.name"
            size="3xl"
            class="size-20 text-3xl"
            :ui="{ root: 'bg-primary/15', fallback: 'font-extrabold text-primary' }"
          />
          <div class="min-w-0 flex-1">
            <h1 class="truncate text-2xl text-highlighted">
              {{ data.name }}
            </h1>
            <p class="text-sm text-muted">
              {{ t('profile.joined', { date: shortDate(data.joined, locale) }) }}
            </p>
          </div>
          <UButton
            icon="i-lucide-settings"
            color="neutral"
            variant="outline"
            to="/app/settings"
            :aria-label="t('app.settings')"
          />
        </UCard>

        <section class="space-y-3">
          <h2 class="text-xl text-highlighted">
            {{ t('profile.stats') }}
          </h2>
          <div class="grid grid-cols-2 gap-3">
            <div
              v-for="s in stats"
              :key="s.key"
              :class="[s.tone, 'tint-card flex items-center gap-3 p-4']"
            >
              <img
                v-if="s.img"
                :src="s.img"
                alt=""
                class="size-9"
              >
              <UIcon
                v-else
                :name="s.icon!"
                class="size-8"
                :class="s.color"
              />
              <div class="min-w-0">
                <p class="text-lg font-extrabold leading-tight text-highlighted tabular sm:text-xl">
                  {{ s.value }}
                </p>
                <p class="text-sm text-muted">
                  {{ s.label }}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          v-if="data.badges.length"
          class="space-y-3"
        >
          <h2 class="text-xl text-highlighted">
            {{ t('profile.badges') }}
          </h2>
          <UCard :ui="{ body: 'p-0 sm:p-0 divide-y divide-default' }">
            <div
              v-for="b in data.badges"
              :key="b.id"
              class="flex items-center gap-4 p-4"
              :data-testid="`badge-${b.id}`"
            >
              <UChip
                :text="b.level ? t('profile.level', { n: b.level }) : undefined"
                :show="b.level > 0"
                size="3xl"
                color="neutral"
                position="bottom-right"
                :ui="{ base: 'px-1.5 font-extrabold' }"
              >
                <UAvatar
                  :icon="b.icon"
                  size="3xl"
                  :ui="{ root: `${b.level ? BADGE_BG[b.color] : 'bg-elevated'} rounded-2xl`, icon: b.level ? 'text-white size-8' : 'text-dimmed size-8' }"
                />
              </UChip>
              <div class="min-w-0 flex-1 space-y-1.5">
                <p class="font-extrabold text-highlighted">
                  {{ pickLang(b.name, locale) || b.name.uz }}
                </p>
                <p class="text-sm text-muted">
                  {{ hintOf(b) }}
                </p>
                <UProgress
                  v-if="b.next !== null"
                  :model-value="Math.min(b.value, b.next)"
                  :max="b.next"
                  color="secondary"
                  size="md"
                />
              </div>
              <span class="hidden text-sm font-bold text-muted tabular sm:block">{{ b.value }}<template v-if="b.next !== null"> / {{ b.next }}</template></span>
            </div>
          </UCard>
        </section>

        <section class="grid gap-3 sm:grid-cols-2">
          <UPageCard
            :title="t('app.analytics')"
            :description="t('profile.analyticsText')"
            icon="i-lucide-chart-column"
            to="/app/analytics"
          />
          <UPageCard
            :title="t('app.mistakes')"
            :description="t('profile.mistakesText')"
            icon="i-lucide-rotate-ccw"
            to="/app/mistakes"
          />
        </section>

        <UCard :ui="{ body: 'flex items-center justify-between gap-4' }">
          <div>
            <p class="font-bold text-highlighted">
              {{ t('profile.sounds') }}
            </p>
            <p class="text-sm text-muted">
              {{ t('profile.soundsText') }}
            </p>
          </div>
          <USwitch
            :model-value="sfx.on.value"
            size="lg"
            :aria-label="t('profile.sounds')"
            @update:model-value="v => { sfx.set(v); if (v) sfx.play('right') }"
          />
        </UCard>
      </div>
    </template>
  </UDashboardPanel>
</template>
