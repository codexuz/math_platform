import { useNow } from '@vueuse/core'

/** The rewards summary (coins, goal, streak week, daily tasks, weekly rank) for the top bar and home. */
export interface GameQuest {
  id: number
  metric: QuestKey
  /** The admin's title per language; `{n}` stands for the target. */
  title: Localized | null
  target: number
  coins: number
  icon: string
  value: number
  done: boolean
  claimed: boolean
}
export interface GameSummary {
  coins: number
  freezes: number
  boostUntil: string | null
  dailyGoal: number
  todayXp: number
  xp: number
  streak: number
  activeToday: boolean
  week: { day: string, active: boolean, today: boolean, future: boolean }[]
  quests: GameQuest[]
  rank: { rank: number | null, xp: number, players: number }
}

export function useGame() {
  return useFetch<GameSummary>('/api/game', { key: 'game', dedupe: 'defer' })
}

/** A task's title in the current language, with the target filled in. */
export function useQuestTitle() {
  const { t, locale } = useI18n()
  return (q: Pick<GameQuest, 'title' | 'metric' | 'target'>) =>
    q.title ? fillN(pickLang(q.title, locale.value) || q.title.uz, q.target) : t(`quests.k.${q.metric}`, { n: q.target })
}

/** Refresh everything that XP, coins or tasks change. */
export function refreshGame() {
  return Promise.all([refreshNuxtData('game'), refreshNuxtData('me'), refreshNuxtData('home')])
}

/** Takes a task's coins with a toast; true when taken. */
export function useClaimQuest() {
  const { t } = useI18n()
  const toast = useToast()
  const showError = useApiError()
  const busy = ref<number | null>(null)
  /** `from` is where the coins fly from (the Claim button). */
  async function claim(id: number, from?: EventTarget | null) {
    busy.value = id
    // Measure now: the button is replaced once the task shows as claimed.
    const box = from instanceof Element ? from.getBoundingClientRect() : null
    const at = box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : null
    try {
      const r = await $fetch<{ coins: number }>('/api/quests/claim', { method: 'POST', body: { id } })
      useSfx().play('coin')
      const fx = useRewardFx()
      fx.reserve('coin', r.coins)
      toast.add({ title: t('game.gotCoins', { n: r.coins }), icon: 'i-lucide-coins', color: 'warning' })
      await refreshGame()
      fx.flyCoins(at, r.coins, { reserved: true })
      return true
    } catch (e) {
      showError(e)
      return false
    } finally {
      busy.value = null
    }
  }
  return { claim, busy }
}

/** Minutes left on the double-XP boost (0 when off), ticking once a minute. */
export function useBoostLeft() {
  const { data: game } = useGame()
  const now = useNow({ interval: 30_000 })
  return computed(() => {
    const until = game.value?.boostUntil ? Date.parse(game.value.boostUntil) : 0
    return until > now.value.getTime() ? Math.ceil((until - now.value.getTime()) / 60_000) : 0
  })
}
