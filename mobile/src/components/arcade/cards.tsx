/** The games of the course that is open: tug of war across the top, then the rounds, each with the learner's best. */
import { Pressable, View } from 'react-native'
import { router } from 'expo-router'
import { LinearGradient } from 'expo-linear-gradient'
import { ChevronRight, Trophy } from 'lucide-react-native'
import { ARCADE_LOOK } from '@site/shared/look'
import type { ArcadeCard, ArcadeView } from '@site/shared/utils/arcade'
import { Text } from '@/components/ui/text'
import { useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'
import { GameTile } from './glyph'

export function GameCards({ view }: { view: ArcadeView }) {
  const { t } = useI18n()
  const rows = view.games.flatMap((_, i) => (i % 2 ? [] : [view.games.slice(i, i + 2)]))
  return (
    <View className="gap-2.5">
      {view.tug && (
        <Pressable onPress={() => router.push('/games/tug')} accessibilityRole="button" testID="game-tug" className="active:opacity-90">
          <LinearGradient colors={[ARCADE_LOOK.tug.from, ARCADE_LOOK.tug.to]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0.4 }} style={{ borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12 }}>
            <GameTile game="tug" light />
            <View className="min-w-0 flex-1 gap-0.5">
              <View className="flex-row items-center gap-2">
                <Text numberOfLines={1} className="shrink font-heading text-base leading-tight text-white">{t('games.tug')}</Text>
                <View className="flex-row items-center gap-1 rounded-full bg-white px-2 py-0.5">
                  <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#e11d48' }} />
                  <Text className="font-body-bold text-xs" style={{ color: '#be123c' }}>{t('tug.live')}</Text>
                </View>
              </View>
              <Text numberOfLines={2} className="text-sm leading-tight text-white">{t('games.tip.tug')}</Text>
            </View>
            <ChevronRight size={20} color="white" />
          </LinearGradient>
        </Pressable>
      )}
      {rows.map(row => <View key={row[0]!.game} className="flex-row gap-2.5">{row.map(c => <Card key={c.game} card={c} />)}</View>)}
    </View>
  )
}

function Card({ card: c }: { card: ArcadeCard }) {
  const { t } = useI18n()
  const ink = useInk()
  return (
    <Pressable onPress={() => router.push({ pathname: '/games/[game]', params: { game: c.game } })} accessibilityRole="button" testID={`game-${c.game}`} className="min-w-0 flex-1 gap-2 rounded-2xl border-2 border-b-4 border-border bg-card p-3 active:mt-0.5 active:border-b-2">
      <View className="flex-row items-start justify-between">
        <GameTile game={c.game} />
        {c.best > 0 && <View className="flex-row items-center gap-1 rounded-full bg-secondary px-2 py-1" accessible accessibilityLabel={t('games.best', { n: c.best })}><Trophy size={13} color={ink.primary} /><Text className="font-body-bold text-sm leading-tight text-secondary-foreground">{c.best}</Text></View>}
      </View>
      <View className="gap-0.5">
        <Text numberOfLines={1} className="font-heading text-base leading-tight text-foreground">{t(`games.${c.game}`)}</Text>
        <Text numberOfLines={2} className="text-sm leading-tight text-muted-foreground">{t(`games.tip.${c.game}`)}</Text>
      </View>
    </Pressable>
  )
}
