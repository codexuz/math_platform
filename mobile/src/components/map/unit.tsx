/**
 * One unit of the path. The unit being played opens with a card (its name, grade and progress);
 * the others with a line and their name. Then its levels, each with its name beside it, and a chest.
 */
import { memo, useEffect } from 'react'
import { Pressable, View } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated'
import { ArrowDownToDot, Blocks, BookOpen, Crown, Languages, Lock, MapPin, MessageCircle, Puzzle, Scale, ShoppingBasket, Trophy, type LucideIcon } from 'lucide-react-native'
import type { LevelIcon, PathLevel, PathUnit } from '@site/shared/utils/path'
import { Text } from '@/components/ui/text'
import { Mascot } from '@/components/mascot'
import { Star } from '@/components/star'
import { useI18n } from '@/lib/i18n'
import { Block, type Tone } from './block'
import { Chest } from './chest'
import { BLOCK, CARD, column, columnX, DIVIDER, PAD, stepY, unitHeight } from './layout'

const ICONS: Record<LevelIcon, LucideIcon> = {
  build: Blocks, catch: ArrowDownToDot, sort: ShoppingBasket, place: MapPin, balance: Scale, pairs: Puzzle,
  mix: Trophy, words: Languages, talk: MessageCircle, topic: BookOpen
}

export const Unit = memo(function Unit({ unit, first, width, dark, next, graded, onLevel, onChest }: {
  unit: PathUnit
  /** Levels in the units before this one: the path and its numbers run on. */
  first: number
  width: number
  dark: boolean
  /** Index of the level to play next, or -1 when it is in another unit. */
  next: number
  graded: boolean
  onLevel: (l: PathLevel) => void
  onChest: (u: PathUnit) => void
}) {
  const { t } = useI18n()
  const total = unit.levels.length
  const done = unit.levels.filter(l => l.state === 'done').length
  const at = (i: number) => ({ col: column(first + i), y: stepY(i, next) })
  return (
    <View style={{ width, height: unitHeight(total, next) }}>
      {next >= 0
        ? (
            <View style={{ height: CARD, paddingHorizontal: PAD }} className="justify-center">
              <View className="flex-row items-center rounded-2xl border-b-4 py-4 pl-5 pr-3" style={{ backgroundColor: '#7c3aed', borderBottomColor: '#5b21b6' }} accessible accessibilityRole="header" testID="unit-card">
                <View className="flex-1 gap-0.5">
                  {graded && <Text className="font-body-semibold text-sm text-white/85">{t('map.grade', { n: unit.grade })}</Text>}
                  <Text numberOfLines={2} className="font-heading text-xl leading-tight text-white">{unit.emoji} {unit.title}</Text>
                  <View className="mt-2.5 flex-row items-center gap-3">
                    <View className="h-2.5 flex-1 overflow-hidden rounded-full bg-black/25"><View className="h-full rounded-full bg-white" style={{ width: `${(done / Math.max(1, total)) * 100}%` }} /></View>
                    <Text className="font-body-bold text-sm text-white">{t('map.levels', { done, total })}</Text>
                  </View>
                </View>
                <Mascot name="flag" size={92} />
              </View>
            </View>
          )
        : (
            <View style={{ height: DIVIDER, paddingHorizontal: PAD }} className="flex-row items-center gap-3" accessible accessibilityRole="header">
              <View className="h-0.5 flex-1 rounded-full bg-border" />
              <Text numberOfLines={1} className="shrink font-body-bold text-base text-foreground">{unit.emoji} {unit.title}</Text>
              <Text className="font-body-semibold text-sm text-muted-foreground">{graded && !done ? t('map.grade', { n: unit.grade }) : t('map.levels', { done, total })}</Text>
              <View className="h-0.5 flex-1 rounded-full bg-border" />
            </View>
          )}

      {unit.levels.map((l, i) => <Step key={l.id} level={l} n={first + i + 1} {...at(i)} width={width} dark={dark} current={i === next} onPress={onLevel} />)}

      <Pressable
        onPress={() => onChest(unit)}
        accessibilityRole="button"
        accessibilityLabel={t('map.chest')}
        accessibilityState={{ disabled: unit.chest !== 'ready' }}
        testID={`chest-${unit.id}`}
        style={{ position: 'absolute', left: columnX(at(total).col, width), top: at(total).y + 6, width: BLOCK, alignItems: 'center' }}
        className="active:opacity-80"
      >
        <Chest state={unit.chest} size={88} />
      </Pressable>
      <Beside col={at(total).col} y={at(total).y} width={width}>
        {right => <Text className={`font-body-bold text-base leading-tight ${unit.chest === 'ready' ? 'text-foreground' : 'text-muted-foreground'} ${right ? '' : 'text-right'}`}>{t(unit.chest === 'taken' ? 'missions.taken' : 'map.chest')}</Text>}
      </Beside>
    </View>
  )
})

/** The free side of a block. */
function Beside({ col, y, width, children }: { col: number, y: number, width: number, children: (right: boolean) => React.ReactNode }) {
  const right = col < 2
  const x = columnX(col, width)
  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', top: y + 8, height: 68, justifyContent: 'center', ...(right ? { left: x + BLOCK + 6, right: PAD } : { left: PAD, right: width - x + 6 }) }}
    >
      {children(right)}
    </View>
  )
}

const Step = memo(function Step({ level: l, n, col, y, width, dark, current, onPress }: { level: PathLevel, n: number, col: number, y: number, width: number, dark: boolean, current: boolean, onPress: (l: PathLevel) => void }) {
  const { t } = useI18n()
  const shut = l.state === 'locked' || l.premium
  const mix = l.icon === 'mix'
  const tone: Tone = shut ? (mix ? 'checkLocked' : 'locked') : mix ? 'check' : l.state === 'done' ? 'done' : 'play'
  const Icon = shut && !mix ? Lock : ICONS[l.icon]
  return (
    <>
      <Pressable
        onPress={() => onPress(l)}
        accessibilityRole="button"
        accessibilityLabel={`${n}. ${l.title}`}
        accessibilityHint={current ? t('map.start') : undefined}
        accessibilityState={{ disabled: shut }}
        testID={`level-${l.id}`}
        style={{ position: 'absolute', left: columnX(col, width), top: y }}
      >
        {({ pressed }) => (
          <>
            <Block tone={tone} icon={Icon} dark={dark} pressed={pressed} />
            {l.premium && <View className="absolute right-1 top-1 h-7 w-7 items-center justify-center rounded-full border-2 border-background bg-flame"><Crown size={14} color="white" fill="white" /></View>}
          </>
        )}
      </Pressable>
      {current && <Bubble x={columnX(col, width)} y={y} label={t('map.start')} />}
      <Beside col={col} y={y} width={width}>
        {right => (
          <View style={{ alignItems: right ? 'flex-start' : 'flex-end' }}>
            <Text className="font-body-semibold text-sm leading-tight text-muted-foreground">{t(l.kind === 'topic' ? 'map.topicN' : 'map.levelN', { n })}</Text>
            <Text numberOfLines={2} className={`font-body-bold text-base leading-tight ${shut ? 'text-muted-foreground' : 'text-foreground'} ${right ? '' : 'text-right'}`}>{l.title}</Text>
            {l.state === 'done' && l.kind === 'game' && (
              <View className="mt-0.5 flex-row" accessible accessibilityLabel={`${l.stars}/3`}>{[1, 2, 3].map(k => <Star key={k} size={18} on={k <= l.stars} empty={dark ? '#443e5c' : '#dcd8e8'} />)}</View>
            )}
          </View>
        )}
      </Beside>
    </>
  )
})

/** "Start" over the level to play next; it bobs gently, the only thing here that moves by itself. */
function Bubble({ x, y, label }: { x: number, y: number, label: string }) {
  const still = useReducedMotion()
  const dy = useSharedValue(0)
  useEffect(() => {
    if (!still) dy.set(withDelay(400, withRepeat(withSequence(withTiming(-5, { duration: 700 }), withTiming(0, { duration: 700 })), -1)))
  }, [still, dy])
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: dy.get() }] }))
  return (
    <Animated.View style={[{ position: 'absolute', left: x - 20, width: BLOCK + 40, top: y - 38, alignItems: 'center', zIndex: 2 }, style]} pointerEvents="none">
      <View className="rounded-xl border-2 border-border bg-card px-4 py-1.5"><Text className="font-heading text-base leading-tight text-primary">{label}</Text></View>
      <View className="border-b-2 border-r-2 border-border bg-card" style={{ width: 11, height: 11, marginTop: -7, transform: [{ rotate: '45deg' }] }} />
    </Animated.View>
  )
}
