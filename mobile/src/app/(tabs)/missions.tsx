/** Missions: the day's goal, its tasks with their coins, and the week's leaders. */
import { useCallback, useRef, useState } from 'react'
import { View } from 'react-native'
import { useFocusEffect } from 'expo-router'
import { Check, Flame, Zap } from 'lucide-react-native'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { Mascot } from '@/components/mascot'
import { Screen } from '@/components/screen'
import { Failed, Loading } from '@/components/state'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { cheer } from '@/lib/haptics'
import { pick, useI18n } from '@/lib/i18n'
import { useApi } from '@/lib/use-api'

interface Game {
  dailyGoal: number
  todayXp: number
  streak: number
  week: { day: string, active: boolean, today: boolean, future: boolean }[]
  quests: { id: number, metric: string, target: number, coins: number, title: { uz?: string, ru?: string, en?: string } | null, value: number, done: boolean, claimed: boolean }[]
}
interface Row { userId: number, name: string, avatar: string | null, xp: number, rank: number, me: boolean }

export default function Missions() {
  const { t, locale } = useI18n()
  const { me, refreshMe } = useAuth()
  const game = useApi<Game>('/api/game', { who: me?.id })
  const board = useApi<{ me: Row | null, rows: Row[] }>('/api/ranking', { period: 'week', who: me?.id })
  const [busy, setBusy] = useState<number | null>(null)
  const { reload } = game
  const { reload: reloadBoard } = board
  const seen = useRef(false)
  useFocusEffect(useCallback(() => {
    if (seen.current) {
      reload(true)
      reloadBoard(true)
    }
    seen.current = true
  }, [reload, reloadBoard]))

  async function claim(id: number) {
    setBusy(id)
    await api('/api/quests/claim', { method: 'POST', body: { id } }).then(cheer).catch(() => {})
    await refreshMe()
    reload(true)
    setBusy(null)
  }

  const g = game.data
  const rows = board.data?.rows.slice(0, 10) ?? []
  const outside = board.data?.me && !rows.some(r => r.me) ? board.data.me : null
  const goal = g ? Math.min(1, g.todayXp / g.dailyGoal) : 0
  return (
    <Screen onRefresh={() => { reload(); reloadBoard(true) }} refreshing={game.refreshing}>
      <Heading size="2xl">{t('missions.title')}</Heading>
      {!g
        ? (game.error ? <Failed code={game.error} onRetry={reload} /> : <Loading />)
        : (
            <>
              <View className="gap-3 rounded-2xl bg-flame-soft p-4">
                <View className="flex-row items-center gap-3">
                  <Flame size={32} color="#f97316" fill={g.streak ? '#f97316' : 'transparent'} />
                  <View className="flex-1">
                    <Text numberOfLines={1} className="font-heading text-lg leading-tight text-foreground">{t('play.streak', { n: g.streak })}</Text>
                    <Text className="text-sm text-muted-foreground">{g.todayXp}/{g.dailyGoal} XP</Text>
                  </View>
                  {goal >= 1 && <View className="h-9 w-9 items-center justify-center rounded-full bg-success"><Check size={20} color="white" strokeWidth={3.5} /></View>}
                </View>
                <Bar value={goal} tone="bg-flame" />
                <View className="flex-row justify-between">
                  {g.week.map(d => (
                    <View key={d.day} className="items-center gap-1">
                      <View className={`h-8 w-8 items-center justify-center rounded-full ${d.active ? 'bg-flame' : 'bg-card'} ${d.today ? 'border-2 border-flame' : ''}`}>{d.active && <Check size={18} color="white" strokeWidth={3} />}</View>
                      <Text className="text-xs text-muted-foreground">{new Date(`${d.day}T12:00:00`).getDate()}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View className="gap-3">
                <Heading size="lg">{t('missions.today')}</Heading>
                <View className="overflow-hidden rounded-2xl border-2 border-border">
                  {g.quests.map((q, i) => (
                    <View key={q.id} className={`gap-1.5 bg-card px-4 py-2.5 ${i ? 'border-t border-border' : ''}`} testID={`quest-${q.id}`}>
                      <View className="flex-row items-center gap-3">
                        <Text numberOfLines={2} className="flex-1 font-body-bold text-base leading-snug text-foreground">{(pick(q.title, locale) || q.metric).replace('{n}', String(q.target))}</Text>
                        {q.done && !q.claimed
                          ? <Button size="sm" variant="positive" onPress={() => claim(q.id)} isDisabled={busy !== null} testID={`claim-${q.id}`}>{busy === q.id ? <ButtonSpinner color="white" /> : <ButtonText>{t('missions.take')} +{q.coins}</ButtonText>}</Button>
                          : q.claimed
                            ? <Text className="font-body-bold text-sm text-success-strong">{t('missions.taken')}</Text>
                            : <View className="flex-row items-center gap-1"><Mascot name="coin" size={20} /><Text className="font-body-bold text-base text-foreground">{q.coins}</Text></View>}
                      </View>
                      {!q.claimed && (
                        <View className="flex-row items-center gap-3">
                          <View className="flex-1"><Bar value={q.value / q.target} tone="bg-success" /></View>
                          <Text className="text-sm text-muted-foreground">{q.value}/{q.target}</Text>
                        </View>
                      )}
                    </View>
                  ))}
                </View>
              </View>

              <View className="gap-3">
                <Heading size="lg">{t('missions.week')}</Heading>
                {!board.data
                  ? (board.error ? <Failed code={board.error} onRetry={reloadBoard} /> : <Loading />)
                  : !rows.length
                      ? <Text className="text-base text-muted-foreground">{t('missions.nobody')}</Text>
                      : (
                          <View className="overflow-hidden rounded-2xl border-2 border-border">
                            {[...rows, ...(outside ? [outside] : [])].map((r, i) => (
                              <View key={r.userId} className={`min-h-12 flex-row items-center gap-3 px-4 py-1 ${i ? 'border-t border-border' : ''} ${r.me ? 'bg-secondary' : 'bg-card'}`}>
                                <Text className={`w-7 text-center font-heading text-lg ${r.rank <= 3 ? 'text-flame' : 'text-muted-foreground'}`}>{r.rank}</Text>
                                <Text style={{ fontSize: 24, lineHeight: 32 }}>{r.avatar ?? '🙂'}</Text>
                                <Text numberOfLines={1} className="flex-1 font-body-bold text-base text-foreground">{r.me ? `${r.name} (${t('missions.you')})` : r.name}</Text>
                                <Zap size={16} color="#f5b400" fill="#f5b400" /><Text className="font-body-bold text-base text-foreground">{r.xp}</Text>
                              </View>
                            ))}
                          </View>
                        )}
              </View>
            </>
          )}
    </Screen>
  )
}

function Bar({ value, tone }: { value: number, tone: string }) {
  return <View className="h-2 overflow-hidden rounded-full bg-border"><View className={`h-full rounded-full ${tone}`} style={{ width: `${Math.round(Math.min(1, value) * 100)}%` }} /></View>
}
