/**
 * The ranking of this week and of all time. The switch stays at the top; under it the podium moves
 * away slower than the list, which slides over it.
 */
import { useCallback, useRef, useState } from 'react'
import { RefreshControl, useWindowDimensions, View } from 'react-native'
import { useFocusEffect } from 'expo-router'
import Animated, { useAnimatedScrollHandler, useAnimatedStyle, useReducedMotion, useSharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Text } from '@/components/ui/text'
import { Podium, type Ranked } from '@/components/podium'
import { Segment } from '@/components/segment'
import { Failed, Loading } from '@/components/state'
import { useAuth } from '@/lib/auth'
import { useI18n } from '@/lib/i18n'
import { useApi } from '@/lib/use-api'

interface Board { players: number, me: Ranked | null, rows: Ranked[] }
type Period = 'week' | 'all'

export default function Ranking() {
  const { t } = useI18n()
  const { me } = useAuth()
  const { top: inset } = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const [period, setPeriod] = useState<Period>('week')
  // Both are loaded, so the switch shows the other one at once.
  const week = useApi<Board>('/api/ranking', { period: 'week', who: me?.id })
  const all = useApi<Board>('/api/ranking', { period: 'all', who: me?.id })
  const { reload: reloadWeek } = week
  const { reload: reloadAll } = all
  const seen = useRef(false)
  useFocusEffect(useCallback(() => {
    if (seen.current) {
      reloadWeek(true)
      reloadAll(true)
    }
    seen.current = true
  }, [reloadWeek, reloadAll]))

  const y = useSharedValue(0)
  const still = useReducedMotion()
  const onScroll = useAnimatedScrollHandler((e) => { y.set(e.contentOffset.y) })
  /** Three depths: the discs hardly move, the podium goes at half the speed, the list at its own. */
  const far = useAnimatedStyle(() => ({ transform: [{ translateY: still ? 0 : y.get() * 0.8 }] }))
  const near = useAnimatedStyle(() => {
    const d = still ? 0 : Math.max(0, y.get())
    return { opacity: 1 - Math.min(0.7, d / 420), transform: [{ translateY: d * 0.5 }, { scale: 1 - Math.min(0.14, d / 1800) }] }
  })

  const { data, error, refreshing, reload } = period === 'week' ? week : all
  const rows = data?.rows ?? []
  const rest = rows.slice(3)
  const mine = data?.me ?? null
  const outside = mine && !rows.some(r => r.me) ? mine : null
  return (
    <View className="flex-1 bg-secondary" testID="ranking">
      <View className="z-10 bg-secondary px-5 pb-3" style={{ paddingTop: inset + 12 }}>
        <View className="w-full max-w-xl self-center">
          <Segment<Period> items={[{ value: 'week', label: t('ranking.week') }, { value: 'all', label: t('ranking.all') }]} value={period} onChange={setPeriod} />
        </View>
      </View>
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} className="flex-1" contentContainerStyle={{ flexGrow: 1 }} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => reload()} tintColor="#7c3aed" />}>
        <View className="items-center overflow-hidden pt-3">
          <Animated.View style={[{ position: 'absolute', top: 40, width: 300, height: 300 }, far]} className="items-center justify-center rounded-full bg-primary/5"><View className="h-48 w-48 rounded-full bg-primary/5" /></Animated.View>
          <Animated.View style={near}><Podium key={period} top={rows.slice(0, 3)} width={Math.min(width - 40, 400)} /></Animated.View>
        </View>
        <View className="-mt-1 grow rounded-t-3xl bg-background pb-6 pt-4">
          <View className="w-full max-w-xl self-center px-3">
            {!data
              ? (error ? <Failed code={error} onRetry={reload} /> : <Loading />)
              : (
                  <>
                    <Text className="px-3 pb-2 text-center text-sm text-muted-foreground" testID="my-rank">
                      {!rows.length ? `${t('ranking.empty')}. ${t('ranking.emptyText')}` : mine ? t('ranking.youAre', { rank: mine.rank, n: data.players, xp: mine.xp }) : t('ranking.join')}
                    </Text>
                    {rest.map((r, i) => <Row key={r.userId} row={r} line={i > 0 && !r.me && !rest[i - 1]!.me} />)}
                  </>
                )}
          </View>
        </View>
      </Animated.ScrollView>
      {/* Beyond the list: the learner's own place stays in sight. */}
      {outside && <View className="border-t-2 border-border bg-background px-3 py-1.5"><View className="w-full max-w-xl self-center"><Row row={outside} /></View></View>}
    </View>
  )
}

function Row({ row: r, line }: { row: Ranked, line?: boolean }) {
  const { t } = useI18n()
  return (
    <View className={`min-h-14 flex-row items-center gap-3 px-3 py-1.5 ${r.me ? 'rounded-2xl bg-secondary' : line ? 'border-t border-border' : ''}`} testID={r.me ? 'rank-me' : `rank-${r.rank}`}>
      <Text className="w-8 text-center font-heading text-base text-muted-foreground" style={{ fontVariant: ['tabular-nums'] }}>{r.rank}</Text>
      <View className="h-10 w-10 items-center justify-center rounded-full bg-muted"><Text style={{ fontSize: 22, lineHeight: 30 }}>{r.avatar ?? '🙂'}</Text></View>
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="font-body-bold text-base leading-tight text-foreground">{r.name}</Text>
        {!!r.grade && <Text className="text-sm leading-tight text-muted-foreground">{t('ranking.grade', { n: r.grade })}</Text>}
      </View>
      <Text className="font-body-bold text-base text-secondary-foreground" style={{ fontVariant: ['tabular-nums'] }}>{t('ranking.xp', { n: r.xp })}</Text>
    </View>
  )
}
