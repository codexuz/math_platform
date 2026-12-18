<script setup lang="ts">
/**
 * Rewards: the daily tasks and the achievements students see, all set here. Tasks give coins once
 * done; each student gets the "every day" tasks plus rotating ones, up to the number a day set here.
 * Achievements have levels at rising steps of what they count.
 */
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Rewards · Admin', robots: 'noindex' })
const { ok, fail } = useAdminToast()

interface Data { quests: QuestDef[], achievements: AchievementDef[], perDay: number }
const { data, refresh } = await useFetch<Data>('/api/admin/rewards', { default: () => ({ quests: [], achievements: [], perDay: QUESTS_PER_DAY }) })

const iconItems = REWARD_ICONS.map((i): { label: string, value: string, icon: string } => ({ label: i.replace('i-lucide-', '').replaceAll('-', ' '), value: i, icon: i }))
const questMetricItems = QUEST_KEYS.map(k => ({ label: QUEST_METRIC_LABELS[k], value: k }))
const badgeMetricItems = BADGE_KEYS.map(k => ({ label: BADGE_METRIC_LABELS[k], value: k }))
const filled = (l: Localized | null, n: number | null) => (l ? fillN(l.uz, n) : '')
const localized = (uz: string, ru: string, en: string): Localized => ({ uz: uz.trim(), ...(ru.trim() ? { ru: ru.trim() } : {}), ...(en.trim() ? { en: en.trim() } : {}) })

// ---------- Tasks a day ----------

const perDay = ref(QUESTS_PER_DAY)
watchEffect(() => { perDay.value = data.value.perDay })
const savingPerDay = ref(false)
async function savePerDay() {
  savingPerDay.value = true
  try {
    await $fetch('/api/admin/rewards/settings', { method: 'PUT', body: { perDay: perDay.value } })
    ok('Saved')
    await refresh()
  } catch (e) {
    fail(e)
  } finally {
    savingPerDay.value = false
  }
}
const dailyCount = computed(() => data.value.quests.filter(q => q.active && q.daily).length)

// ---------- Daily tasks ----------

const questOpen = ref(false)
const questId = ref<number | null>(null)
const quest = reactive({ metric: 'xp' as QuestKey, target: 10, coins: 10, icon: 'i-lucide-zap' as string, uz: '', ru: '', en: '', daily: false, active: true, position: 0 })
function editQuest(q?: QuestDef) {
  questId.value = q?.id ?? null
  Object.assign(quest, q
    ? { metric: q.metric, target: q.target, coins: q.coins, icon: q.icon, uz: q.title?.uz ?? '', ru: q.title?.ru ?? '', en: q.title?.en ?? '', daily: q.daily, active: q.active, position: q.position }
    : { metric: 'xp', target: 10, coins: 10, icon: 'i-lucide-zap', uz: '', ru: '', en: '', daily: false, active: true, position: data.value.quests.length })
  questOpen.value = true
}
const questBody = (q: typeof quest) => ({
  metric: q.metric, target: q.target, coins: q.coins, icon: q.icon, daily: q.daily, active: q.active, position: q.position,
  title: localized(q.uz, q.ru, q.en)
})
const saving = ref(false)
async function saveQuest() {
  saving.value = true
  try {
    if (questId.value) await $fetch(`/api/admin/rewards/quests/${questId.value}`, { method: 'PUT', body: questBody(quest) })
    else await $fetch('/api/admin/rewards/quests', { method: 'POST', body: questBody(quest) })
    ok('Task saved')
    questOpen.value = false
    await refresh()
  } catch (e) {
    fail(e)
  } finally {
    saving.value = false
  }
}
async function toggleQuest(q: QuestDef, active: boolean) {
  try {
    await $fetch(`/api/admin/rewards/quests/${q.id}`, { method: 'PUT', body: { ...q, active, title: q.title ?? { uz: QUEST_METRIC_LABELS[q.metric] } } })
    await refresh()
  } catch (e) {
    fail(e)
  }
}

// ---------- Achievements ----------

const badgeOpen = ref(false)
const badgeId = ref<number | null>(null)
const badge = reactive({ metric: 'xp' as BadgeKey, steps: '', icon: 'i-lucide-trophy' as string, color: 'primary' as BadgeColor, uz: '', ru: '', en: '', hintUz: '', hintRu: '', hintEn: '', active: true, position: 0 })
function editBadge(b?: AchievementDef) {
  badgeId.value = b?.id ?? null
  Object.assign(badge, b
    ? { metric: b.metric, steps: b.steps.join(', '), icon: b.icon, color: b.color, uz: b.name.uz, ru: b.name.ru ?? '', en: b.name.en ?? '', hintUz: b.hint?.uz ?? '', hintRu: b.hint?.ru ?? '', hintEn: b.hint?.en ?? '', active: b.active, position: b.position }
    : { metric: 'xp', steps: '', icon: 'i-lucide-trophy', color: 'primary', uz: '', ru: '', en: '', hintUz: '', hintRu: '', hintEn: '', active: true, position: data.value.achievements.length })
  badgeOpen.value = true
}
const steps = computed(() => badge.steps.split(/[\s,;]+/).filter(Boolean).map(Number))
const stepsOk = computed(() => steps.value.length > 0 && steps.value.length <= 10 && steps.value.every((v, i) => Number.isInteger(v) && v > 0 && (i === 0 || v > steps.value[i - 1]!)))
const badgeBody = (b: typeof badge) => ({
  metric: b.metric, steps: steps.value, icon: b.icon, color: b.color, active: b.active, position: b.position,
  name: localized(b.uz, b.ru, b.en),
  hint: b.hintUz.trim() ? localized(b.hintUz, b.hintRu, b.hintEn) : null
})
async function saveBadge() {
  saving.value = true
  try {
    if (badgeId.value) await $fetch(`/api/admin/rewards/achievements/${badgeId.value}`, { method: 'PUT', body: badgeBody(badge) })
    else await $fetch('/api/admin/rewards/achievements', { method: 'POST', body: badgeBody(badge) })
    ok('Achievement saved')
    badgeOpen.value = false
    await refresh()
  } catch (e) {
    fail(e)
  } finally {
    saving.value = false
  }
}
async function toggleBadge(b: AchievementDef, active: boolean) {
  try {
    await $fetch(`/api/admin/rewards/achievements/${b.id}`, { method: 'PUT', body: { ...b, active } })
    await refresh()
  } catch (e) {
    fail(e)
  }
}

async function remove(kind: 'quests' | 'achievements', id: number | null) {
  if (!id || !confirm(kind === 'quests' ? 'Delete this task?' : 'Delete this achievement? Students lose its levels.')) return
  try {
    await $fetch(`/api/admin/rewards/${kind}/${id}`, { method: 'DELETE' })
    ok('Deleted')
    questOpen.value = false
    badgeOpen.value = false
    await refresh()
  } catch (e) {
    fail(e)
  }
}
</script>

<template>
  <UDashboardPanel id="admin-rewards">
    <template #header>
      <AdminNavbar title="Rewards" />
    </template>
    <template #body>
      <div class="mx-auto w-full max-w-4xl space-y-6">
        <UCard :ui="{ body: 'p-0 sm:p-0' }">
          <template #header>
            <div class="flex flex-wrap items-start gap-3">
              <div class="min-w-0 flex-1">
                <h2 class="font-bold text-highlighted">
                  Daily tasks
                </h2>
                <p class="text-sm text-muted">
                  Each student gets the tasks marked “every day”, then rotating ones picked per student, up to the number a day. Coins are taken once a task is done.
                </p>
              </div>
              <UButton
                label="New task"
                icon="i-lucide-plus"
                data-testid="new-quest"
                @click="editQuest()"
              />
            </div>
            <div class="mt-4 flex flex-wrap items-end gap-2">
              <UFormField
                label="Tasks a day"
                :help="dailyCount > perDay ? `${dailyCount} tasks are marked every day, so students get ${dailyCount}.` : undefined"
              >
                <UInputNumber
                  v-model="perDay"
                  :min="1"
                  :max="10"
                  class="w-32"
                  data-testid="per-day"
                />
              </UFormField>
              <UButton
                label="Save"
                color="neutral"
                variant="outline"
                :loading="savingPerDay"
                data-testid="per-day-save"
                @click="savePerDay"
              />
            </div>
          </template>
          <p
            v-if="!data.quests.length"
            class="p-6 text-sm text-muted"
          >
            No tasks yet. Students see an empty task list until you add one.
          </p>
          <div class="divide-y divide-default">
            <div
              v-for="q in data.quests"
              :key="q.id"
              class="flex items-center gap-3 px-4 py-3 sm:px-6"
              :class="q.active ? '' : 'opacity-60'"
              :data-testid="`admin-quest-${q.id}`"
            >
              <UAvatar
                :icon="q.icon"
                size="lg"
                :ui="{ root: 'bg-secondary-400 rounded-lg', icon: 'text-secondary-950' }"
              />
              <button
                type="button"
                class="min-w-0 flex-1 text-start"
                @click="editQuest(q)"
              >
                <span class="block truncate font-semibold text-highlighted">{{ filled(q.title, q.target) || QUEST_METRIC_LABELS[q.metric] }}</span>
                <span class="block truncate text-xs text-muted">{{ QUEST_METRIC_LABELS[q.metric] }} ≥ {{ q.target }} · {{ q.coins }} coins</span>
              </button>
              <UBadge
                v-if="q.daily"
                label="Every day"
                color="primary"
                variant="soft"
                size="sm"
                class="max-sm:hidden"
              />
              <USwitch
                :model-value="q.active"
                :aria-label="q.active ? 'Turn off' : 'Turn on'"
                @update:model-value="toggleQuest(q, $event)"
              />
              <UButton
                icon="i-lucide-pencil"
                color="neutral"
                variant="ghost"
                size="sm"
                aria-label="Edit task"
                @click="editQuest(q)"
              />
            </div>
          </div>
        </UCard>

        <UCard :ui="{ body: 'p-0 sm:p-0' }">
          <template #header>
            <div class="flex flex-wrap items-start gap-3">
              <div class="min-w-0 flex-1">
                <h2 class="font-bold text-highlighted">
                  Achievements
                </h2>
                <p class="text-sm text-muted">
                  Shown on the student's profile. Each number in Steps is a level; the next step is what the hint asks for.
                </p>
              </div>
              <UButton
                label="New achievement"
                icon="i-lucide-plus"
                data-testid="new-badge"
                @click="editBadge()"
              />
            </div>
          </template>
          <p
            v-if="!data.achievements.length"
            class="p-6 text-sm text-muted"
          >
            No achievements yet. The profile hides the section until you add one.
          </p>
          <div class="divide-y divide-default">
            <div
              v-for="b in data.achievements"
              :key="b.id"
              class="flex items-center gap-3 px-4 py-3 sm:px-6"
              :class="b.active ? '' : 'opacity-60'"
              :data-testid="`admin-badge-${b.id}`"
            >
              <UAvatar
                :icon="b.icon"
                size="lg"
                :ui="{ root: `${BADGE_BG[b.color]} rounded-lg`, icon: 'text-white' }"
              />
              <button
                type="button"
                class="min-w-0 flex-1 text-start"
                @click="editBadge(b)"
              >
                <span class="block truncate font-semibold text-highlighted">{{ b.name.uz }}</span>
                <span class="block truncate text-xs text-muted">{{ BADGE_METRIC_LABELS[b.metric] }} · levels at {{ b.steps.join(' · ') }}</span>
              </button>
              <USwitch
                :model-value="b.active"
                :aria-label="b.active ? 'Turn off' : 'Turn on'"
                @update:model-value="toggleBadge(b, $event)"
              />
              <UButton
                icon="i-lucide-pencil"
                color="neutral"
                variant="ghost"
                size="sm"
                aria-label="Edit achievement"
                @click="editBadge(b)"
              />
            </div>
          </div>
        </UCard>
      </div>

      <UModal
        v-model:open="questOpen"
        :title="questId ? 'Edit task' : 'New task'"
      >
        <template #body>
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="flex items-center gap-3 rounded-lg bg-elevated p-3 sm:col-span-2">
              <UAvatar
                :icon="quest.icon"
                size="lg"
                :ui="{ root: 'bg-secondary-400 rounded-lg', icon: 'text-secondary-950' }"
              />
              <div class="min-w-0">
                <p class="truncate font-bold text-highlighted">
                  {{ fillN(quest.uz, quest.target) || 'Title' }}
                </p>
                <p class="text-xs text-muted">
                  0 / {{ quest.target }} · {{ quest.coins }} coins
                </p>
              </div>
            </div>
            <UFormField
              label="Counts"
              class="sm:col-span-2"
            >
              <USelect
                v-model="quest.metric"
                :items="questMetricItems"
                class="w-full"
                data-testid="quest-metric"
              />
            </UFormField>
            <UFormField label="Target">
              <UInputNumber
                v-model="quest.target"
                :min="1"
                class="w-full"
                data-testid="quest-target"
              />
            </UFormField>
            <UFormField label="Coins">
              <UInputNumber
                v-model="quest.coins"
                :min="0"
                class="w-full"
                data-testid="quest-coins"
              />
            </UFormField>
            <UFormField
              label="Title (uz)"
              help="{n} is replaced by the target"
              required
              class="sm:col-span-2"
            >
              <UInput
                v-model="quest.uz"
                placeholder="{n} ta savolga to‘g‘ri javob bering"
                class="w-full"
                data-testid="quest-uz"
              />
            </UFormField>
            <UFormField label="Title (ru)">
              <UInput
                v-model="quest.ru"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Title (en)">
              <UInput
                v-model="quest.en"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Icon">
              <USelectMenu
                v-model="quest.icon"
                :items="iconItems"
                value-key="value"
                :icon="quest.icon"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Position">
              <UInputNumber
                v-model="quest.position"
                :min="0"
                class="w-full"
              />
            </UFormField>
            <USwitch
              v-model="quest.daily"
              label="Every day"
              description="Always in the student's list"
              data-testid="quest-daily"
            />
            <USwitch
              v-model="quest.active"
              label="On"
              description="Off hides it from students"
            />
          </div>
        </template>
        <template #footer>
          <div class="flex w-full gap-2">
            <UButton
              v-if="questId"
              label="Delete"
              color="error"
              variant="ghost"
              @click="remove('quests', questId)"
            />
            <UButton
              label="Cancel"
              color="neutral"
              variant="ghost"
              class="ms-auto"
              @click="questOpen = false"
            />
            <UButton
              label="Save"
              :loading="saving"
              :disabled="!quest.uz.trim()"
              data-testid="quest-save"
              @click="saveQuest"
            />
          </div>
        </template>
      </UModal>

      <UModal
        v-model:open="badgeOpen"
        :title="badgeId ? 'Edit achievement' : 'New achievement'"
      >
        <template #body>
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="flex items-center gap-3 rounded-lg bg-elevated p-3 sm:col-span-2">
              <UAvatar
                :icon="badge.icon"
                size="xl"
                :ui="{ root: `${BADGE_BG[badge.color]} rounded-xl`, icon: 'text-white' }"
              />
              <div class="min-w-0">
                <p class="truncate font-bold text-highlighted">
                  {{ badge.uz || 'Name' }}
                </p>
                <p class="truncate text-xs text-muted">
                  {{ badge.hintUz && stepsOk ? fillN(badge.hintUz, steps[0]!) : BADGE_METRIC_LABELS[badge.metric] }}
                </p>
              </div>
            </div>
            <UFormField
              label="Counts"
              class="sm:col-span-2"
            >
              <USelect
                v-model="badge.metric"
                :items="badgeMetricItems"
                class="w-full"
                data-testid="badge-metric"
              />
            </UFormField>
            <UFormField
              label="Steps"
              help="One number per level, rising: 3, 7, 30"
              :error="badge.steps && !stepsOk ? 'Whole numbers, each higher than the one before (up to 10).' : undefined"
              required
              class="sm:col-span-2"
            >
              <UInput
                v-model="badge.steps"
                placeholder="3, 7, 30"
                class="w-full"
                data-testid="badge-steps"
              />
            </UFormField>
            <UFormField
              label="Name (uz)"
              required
              class="sm:col-span-2"
            >
              <UInput
                v-model="badge.uz"
                class="w-full"
                data-testid="badge-uz"
              />
            </UFormField>
            <UFormField label="Name (ru)">
              <UInput
                v-model="badge.ru"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Name (en)">
              <UInput
                v-model="badge.en"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Hint (uz)"
              help="What to do for the next level; {n} is the next step"
              class="sm:col-span-2"
            >
              <UInput
                v-model="badge.hintUz"
                placeholder="{n} XP to‘plang"
                class="w-full"
                data-testid="badge-hint"
              />
            </UFormField>
            <UFormField label="Hint (ru)">
              <UInput
                v-model="badge.hintRu"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Hint (en)">
              <UInput
                v-model="badge.hintEn"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Icon">
              <USelectMenu
                v-model="badge.icon"
                :items="iconItems"
                value-key="value"
                :icon="badge.icon"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Colour">
              <div
                class="flex flex-wrap gap-2"
                role="radiogroup"
                aria-label="Colour"
              >
                <button
                  v-for="c in BADGE_COLORS"
                  :key="c"
                  type="button"
                  role="radio"
                  :aria-checked="badge.color === c"
                  :aria-label="c"
                  class="size-8 rounded-lg ring-offset-2 ring-offset-default transition focus-visible:outline-2 focus-visible:outline-primary"
                  :class="[BADGE_BG[c], badge.color === c ? 'ring-2 ring-highlighted' : '']"
                  @click="badge.color = c"
                />
              </div>
            </UFormField>
            <UFormField label="Position">
              <UInputNumber
                v-model="badge.position"
                :min="0"
                class="w-full"
              />
            </UFormField>
            <USwitch
              v-model="badge.active"
              label="On"
              description="Off hides it from profiles"
              class="self-end"
            />
          </div>
        </template>
        <template #footer>
          <div class="flex w-full gap-2">
            <UButton
              v-if="badgeId"
              label="Delete"
              color="error"
              variant="ghost"
              @click="remove('achievements', badgeId)"
            />
            <UButton
              label="Cancel"
              color="neutral"
              variant="ghost"
              class="ms-auto"
              @click="badgeOpen = false"
            />
            <UButton
              label="Save"
              :loading="saving"
              :disabled="!badge.uz.trim() || !stepsOk"
              data-testid="badge-save"
              @click="saveBadge"
            />
          </div>
        </template>
      </UModal>
    </template>
  </UDashboardPanel>
</template>
