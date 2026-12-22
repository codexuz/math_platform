<script setup lang="ts">
/** How learners do in the course: in total and by skill, each of them against each lesson and each skill, and the questions missed most. */
const props = defineProps<{ courseId: number, levelId?: number }>()
interface Report {
  learners: number
  completion: number
  percent: number | null
  waiting: number
  skills: { skill: Skill, percent: number, learners: number, questions: number }[]
  steps: { id: number, kind: StepKind, title: Localized, unit: Localized, started: number, done: number, percent: number | null, exercises: { id: number, name: string, form: ExerciseForm, tried: number, passed: number, percent: number | null }[] }[]
  rows: { userId: number, name: string, grade: number | null, cells: Record<number, ReportCell>, done: number, percent: number | null, last: string, skills: SkillScores }[]
  missed: { id: number, stepId: number, stem: string, answers: number, wrong: number }[]
}
const { data, status } = useFetch<Report>(() => `/api/admin/courses/${props.courseId}/report`, { query: { level: computed(() => props.levelId) }, lazy: true, server: false })
const by = ref<'learners' | 'lessons' | 'skills'>('learners')
/** One skill for everything says nothing: a course of number problems, say. */
const skills = computed(() => (data.value && data.value.skills.some(s => s.skill !== 'general') ? data.value.skills : []))
const views = computed(() => [{ label: 'Learners', value: 'learners' }, { label: 'Lessons', value: 'lessons' }, ...(skills.value.length ? [{ label: 'Skills', value: 'skills' }] : [])])
watch(views, (v) => { if (!v.some(x => x.value === by.value)) by.value = 'learners' })
const SKILL_ICONS: Record<Skill, string> = { reading: 'i-lucide-book-open', listening: 'i-lucide-headphones', grammar: 'i-lucide-spell-check', vocabulary: 'i-lucide-languages', writing: 'i-lucide-pencil-line', general: 'i-lucide-circle-check' }
const tone = (p: number | null) => (p === null ? 'text-muted' : p >= 80 ? 'text-success' : p >= 50 ? 'text-orange-700 dark:text-orange-300' : 'text-error')
const pct = (p: number | null) => (p === null ? '–' : `${p}%`)
const day = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
</script>

<template>
  <div
    v-if="!data"
    class="space-y-3"
  >
    <USkeleton
      v-for="n in 4"
      :key="n"
      class="h-14 rounded-xl"
    />
    <p
      v-if="status === 'error'"
      class="text-error"
    >
      The results could not be loaded. Reload the page.
    </p>
  </div>
  <UEmpty
    v-else-if="!data.learners"
    icon="i-lucide-chart-column"
    title="Nobody has finished a lesson here yet"
    description="Results appear as soon as learners do."
    variant="naked"
    class="py-12"
  />
  <div
    v-else
    class="space-y-6"
    data-testid="report"
  >
    <dl class="flex flex-wrap gap-x-10 gap-y-3">
      <div>
        <dt class="text-sm text-muted">
          Learners
        </dt>
        <dd class="text-2xl font-bold text-highlighted tabular">
          {{ data.learners }}
        </dd>
      </div>
      <div>
        <dt class="text-sm text-muted">
          Lessons finished
        </dt>
        <dd class="text-2xl font-bold text-highlighted tabular">
          {{ data.completion }}%
        </dd>
      </div>
      <div>
        <dt class="text-sm text-muted">
          Right answers
        </dt>
        <dd
          class="text-2xl font-bold tabular"
          :class="tone(data.percent)"
        >
          {{ pct(data.percent) }}
        </dd>
      </div>
      <div v-if="data.waiting">
        <dt class="text-sm text-muted">
          To check
        </dt>
        <dd class="text-2xl font-bold tabular">
          <NuxtLink
            to="/admin/courses?tab=marking"
            class="text-orange-700 hover:underline dark:text-orange-300"
          >{{ data.waiting }}</NuxtLink>
        </dd>
      </div>
    </dl>

    <section
      v-if="skills.length"
      class="space-y-3"
      data-testid="report-skills"
    >
      <h2 class="font-semibold text-highlighted">
        By skill
      </h2>
      <ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <li
          v-for="s in skills"
          :key="s.skill"
          class="rounded-2xl border border-default bg-default p-4"
        >
          <p class="flex items-center gap-2">
            <UIcon
              :name="SKILL_ICONS[s.skill]"
              class="size-4.5 text-muted"
            />
            <span class="min-w-0 flex-1 truncate font-medium text-highlighted">{{ SKILL_LABELS[s.skill] }}</span>
            <span
              class="text-lg font-bold tabular"
              :class="tone(s.percent)"
            >{{ s.percent }}%</span>
          </p>
          <UProgress
            :model-value="s.percent"
            :color="s.percent >= 80 ? 'success' : s.percent >= 50 ? 'warning' : 'error'"
            size="sm"
            class="mt-2"
            :aria-label="SKILL_LABELS[s.skill]"
          />
          <p class="mt-2 text-sm text-muted">
            {{ plural(s.learners, 'learner') }}, {{ plural(s.questions, 'question') }}
          </p>
        </li>
      </ul>
    </section>

    <UTabs
      v-model="by"
      :items="views"
      :content="false"
      size="sm"
      class="w-fit"
    />

    <div
      v-if="by === 'learners'"
      class="overflow-x-auto rounded-2xl border border-default bg-default"
    >
      <table class="min-w-full text-sm">
        <thead>
          <tr class="border-b border-default text-muted">
            <th class="sticky start-0 z-10 bg-default px-4 py-2.5 text-start font-medium">
              Learner
            </th>
            <th class="px-3 py-2.5 text-end font-medium">
              Finished
            </th>
            <th class="px-3 py-2.5 text-end font-medium">
              Right
            </th>
            <th class="px-3 py-2.5 text-end font-medium">
              Last
            </th>
            <th
              v-for="(s, i) in data.steps"
              :key="s.id"
              class="min-w-12 px-1.5 py-2.5 text-center font-medium"
              :title="`${s.unit.uz}: ${s.title.uz}`"
            >
              <NuxtLink
                :to="`/admin/lessons/${s.id}`"
                class="tabular hover:text-primary hover:underline"
              >{{ i + 1 }}</NuxtLink>
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          <tr
            v-for="r in data.rows"
            :key="r.userId"
          >
            <th class="sticky start-0 z-10 max-w-44 truncate bg-default px-4 py-2.5 text-start font-medium text-highlighted">
              <NuxtLink
                :to="`/admin/users/${r.userId}`"
                class="hover:text-primary hover:underline"
              >{{ r.name || `#${r.userId}` }}</NuxtLink>
            </th>
            <td class="px-3 py-2.5 text-end whitespace-nowrap tabular">
              {{ r.done }} / {{ data.steps.length }}
            </td>
            <td
              class="px-3 py-2.5 text-end font-semibold tabular"
              :class="tone(r.percent)"
            >
              {{ pct(r.percent) }}
            </td>
            <td class="px-3 py-2.5 text-end whitespace-nowrap text-muted">
              {{ day(r.last) }}
            </td>
            <td
              v-for="s in data.steps"
              :key="s.id"
              class="px-1.5 py-2.5 text-center text-xs tabular"
            >
              <span
                v-if="r.cells[s.id]"
                :class="[tone(r.cells[s.id]!.percent), r.cells[s.id]!.done ? 'font-semibold' : 'opacity-70']"
                :title="r.cells[s.id]!.done ? 'Finished' : 'Started, not finished'"
              >
                <UIcon
                  v-if="r.cells[s.id]!.percent === null"
                  :name="r.cells[s.id]!.done ? 'i-lucide-check' : 'i-lucide-ellipsis'"
                  class="size-4"
                  :class="r.cells[s.id]!.done ? 'text-success' : ''"
                /><template v-else>{{ r.cells[s.id]!.percent }}{{ r.cells[s.id]!.done ? '' : '…' }}</template>
              </span>
              <span
                v-else
                class="text-dimmed"
              >·</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p
      v-if="by === 'learners'"
      class="-mt-3 text-sm text-muted"
    >
      The numbered columns are the lessons in order, with the share of right answers in percent. “…” is a lesson not finished yet.
    </p>

    <template v-if="by === 'skills'">
      <div
        class="overflow-x-auto rounded-2xl border border-default bg-default"
        data-testid="report-skills-table"
      >
        <table class="min-w-full text-sm">
          <thead>
            <tr class="border-b border-default text-muted">
              <th class="sticky start-0 z-10 bg-default px-4 py-2.5 text-start font-medium">
                Learner
              </th>
              <th
                v-for="s in skills"
                :key="s.skill"
                class="px-3 py-2.5 text-end font-medium"
              >
                {{ SKILL_LABELS[s.skill] }}
              </th>
              <th class="px-4 py-2.5 text-start font-medium">
                Needs most work
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            <tr
              v-for="r in data.rows"
              :key="r.userId"
            >
              <th class="sticky start-0 z-10 max-w-44 truncate bg-default px-4 py-2.5 text-start font-medium text-highlighted">
                <NuxtLink
                  :to="`/admin/users/${r.userId}`"
                  class="hover:text-primary hover:underline"
                >{{ r.name || `#${r.userId}` }}</NuxtLink>
              </th>
              <td
                v-for="s in skills"
                :key="s.skill"
                class="px-3 py-2.5 text-end tabular"
              >
                <span
                  v-if="r.skills[s.skill]"
                  :class="tone(r.skills[s.skill]!.percent)"
                  :title="plural(r.skills[s.skill]!.questions, 'question')"
                >{{ r.skills[s.skill]!.percent }}%</span>
                <span
                  v-else
                  class="text-dimmed"
                >·</span>
              </td>
              <td class="px-4 py-2.5 whitespace-nowrap">
                <UBadge
                  v-if="weakestSkill(r.skills)"
                  :label="`${SKILL_LABELS[weakestSkill(r.skills)!.skill]}, ${weakestSkill(r.skills)!.percent}%`"
                  :icon="SKILL_ICONS[weakestSkill(r.skills)!.skill]"
                  color="warning"
                  variant="subtle"
                />
                <span
                  v-else
                  class="text-muted"
                >Not enough answers yet</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="-mt-3 text-sm text-muted">
        From the best try at each exercise and test. A skill counts once a learner has met it in three questions.
      </p>
    </template>

    <ul
      v-if="by === 'lessons'"
      class="divide-y divide-default rounded-2xl border border-default bg-default"
    >
      <li
        v-for="(s, i) in data.steps"
        :key="s.id"
        class="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3 text-sm"
      >
        <span class="w-5 text-muted tabular">{{ i + 1 }}</span>
        <NuxtLink
          :to="`/admin/lessons/${s.id}`"
          class="min-w-40 flex-1 truncate font-medium text-highlighted hover:text-primary"
        >{{ s.title.uz }}</NuxtLink>
        <UProgress
          :model-value="Math.round(s.done / data.learners * 100)"
          size="sm"
          class="w-28"
          :aria-label="`Finished by ${s.done} of ${data.learners}`"
        />
        <span class="w-20 text-end text-muted tabular">{{ s.done }} / {{ data.learners }}</span>
        <span
          class="w-12 text-end font-semibold tabular"
          :class="tone(s.percent)"
        >{{ pct(s.percent) }}</span>
        <ul
          v-if="s.exercises.length"
          class="w-full space-y-1 ps-9 text-muted"
        >
          <li
            v-for="x in s.exercises"
            :key="x.id"
            class="flex items-center gap-x-4"
          >
            <UIcon
              :name="FORM_ICONS[x.form]"
              class="size-4 shrink-0"
            />
            <span class="min-w-0 flex-1 truncate">{{ x.name }}</span>
            <span class="text-end tabular">{{ x.tried ? `passed ${x.passed} of ${x.tried}` : 'not tried' }}</span>
            <span
              class="w-12 text-end tabular"
              :class="tone(x.percent)"
            >{{ pct(x.percent) }}</span>
          </li>
        </ul>
      </li>
    </ul>

    <section
      v-if="data.missed.length"
      class="space-y-3"
    >
      <h2 class="font-semibold text-highlighted">
        Questions missed most
      </h2>
      <ul class="divide-y divide-default rounded-2xl border border-default bg-default">
        <li
          v-for="q in data.missed"
          :key="`${q.stepId}-${q.id}`"
          class="flex items-center gap-4 px-4 py-3 text-sm"
        >
          <NuxtLink
            :to="`/admin/lessons/${q.stepId}?question=${q.id}`"
            class="min-w-0 flex-1 text-highlighted hover:text-primary"
          ><MathText
            :text="oneLine(q.stem)"
            inline
            class="block truncate"
          /></NuxtLink>
          <span class="shrink-0 text-muted tabular">wrong {{ q.wrong }} of {{ q.answers }}</span>
        </li>
      </ul>
    </section>
  </div>
</template>
