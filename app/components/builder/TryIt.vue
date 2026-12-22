<script setup lang="ts">
/** Plays a lesson's games (or a review) as learners meet them, as it stands in the editor. Nothing is counted. */
import { shownFace, solution } from '#shared/look'

const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ stepId: number, activities: Activity[] }>()
const b = useBuilder()
const { t } = useI18n()
const { speak, hush } = useSpeech()
const rounds = ref<Round[]>([])
const at = ref(0)
const done = ref<{ right: boolean } | null>(null)
const loading = ref(false)
async function deal() {
  loading.value = true
  at.value = 0
  done.value = null
  rounds.value = (await b.act(() => $fetch<{ rounds: Round[] }>(`/api/admin/lessons/${props.stepId}/rounds`, { method: 'POST', body: { activities: props.activities } })))?.rounds ?? []
  loading.value = false
}
watch(open, (v) => {
  if (v) deal()
  else hush()
})
const round = computed(() => rounds.value[at.value] ?? null)
const face = computed(() => (round.value ? shownFace(round.value) : null))
const answer = computed(() => (round.value && done.value && !done.value.right ? solution(round.value) : null))
function next() {
  done.value = null
  at.value++
}
function onMove(m: Move) {
  if (!round.value || done.value) return
  if (round.value.game === 'meet') return next()
  done.value = { right: isRight(round.value, m) }
}
</script>

<template>
  <USlideover
    v-model:open="open"
    title="Try it"
    :description="rounds.length && round ? `Round ${at + 1} of ${rounds.length}` : 'As learners play it'"
    :ui="{ content: 'max-w-lg!', body: 'game' }"
  >
    <template #body>
      <div
        v-if="round"
        :key="at"
        class="flex min-h-full flex-col gap-4"
        data-testid="try-round"
      >
        <div class="flex items-center gap-3">
          <p class="flex-1 text-xl font-extrabold text-highlighted">
            {{ t(`g.ask.${round.ask}`, round.vars ?? {}) }}
          </p>
          <UButton
            v-if="round.say && round.game !== 'meet'"
            icon="i-lucide-volume-2"
            variant="soft"
            aria-label="Listen"
            @click="speak(round.say)"
          />
        </div>
        <GameCard
          v-if="face"
          :face="face"
          size="lg"
        />
        <GameRound
          :round="round"
          :done="done"
          @move="onMove"
        />
      </div>
      <div
        v-else
        class="grid min-h-60 place-items-center text-center"
      >
        <UIcon
          v-if="loading"
          name="i-lucide-loader-circle"
          class="size-8 animate-spin text-primary"
        />
        <div
          v-else
          class="space-y-3"
        >
          <p class="text-lg font-semibold text-highlighted">
            {{ rounds.length ? 'That is the whole set.' : 'There is nothing to play yet.' }}
          </p>
          <UButton
            v-if="rounds.length"
            icon="i-lucide-rotate-ccw"
            label="Play with new rounds"
            data-testid="try-again"
            @click="deal"
          />
        </div>
      </div>
    </template>
    <template
      v-if="round"
      #footer
    >
      <p
        v-if="done"
        class="flex-1 font-semibold"
        :class="done.right ? 'text-success' : 'text-orange-700 dark:text-orange-300'"
      >
        {{ done.right ? 'Right' : answer ? `Not right. Answer: ${answer}` : 'Not right' }}
      </p>
      <UButton
        :label="done ? 'Next round' : 'Skip'"
        :color="done ? 'primary' : 'neutral'"
        :variant="done ? 'solid' : 'ghost'"
        class="ms-auto"
        data-testid="try-next"
        @click="next"
      />
    </template>
  </USlideover>
</template>
