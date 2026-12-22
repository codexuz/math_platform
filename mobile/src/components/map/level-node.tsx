/** One level on the path: a raised button that sinks when pressed, its stars and its name. */
import { memo, useEffect } from 'react'
import { Pressable, View } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated'
import { ArrowDownToDot, Blocks, BookOpen, Check, Crown, Languages, Lock, MapPin, MessageCircle, Puzzle, Scale, ShoppingBasket, Trophy, type LucideIcon } from 'lucide-react-native'
import type { LevelIcon, PathLevel } from '@site/shared/utils/path'
import { Text } from '@/components/ui/text'
import { Star } from '@/components/star'
import { NODE } from './layout'

const ICONS: Record<LevelIcon, LucideIcon> = {
  build: Blocks, catch: ArrowDownToDot, sort: ShoppingBasket, place: MapPin, balance: Scale, pairs: Puzzle,
  mix: Trophy, words: Languages, talk: MessageCircle, topic: BookOpen
}

export const LevelNode = memo(function LevelNode({ level, current, dark, startLabel, onPress }: { level: PathLevel, current: boolean, dark: boolean, startLabel: string, onPress: (l: PathLevel) => void }) {
  const locked = level.state === 'locked'
  const Icon = level.premium ? Crown : locked ? Lock : level.state === 'done' && level.icon === 'topic' ? Check : ICONS[level.icon]
  const gold = level.icon === 'mix'
  const [face, edge] = locked
    ? (dark ? ['#3b4757', '#28323f'] : ['#d5dbe3', '#b3bcc8'])
    : gold ? ['#f59e0b', '#b45309'] : level.icon === 'topic' && level.state === 'done' ? ['#0bab63', '#046e3f'] : ['#7c3aed', '#4c1d95']
  return (
    <View style={{ width: 150, alignItems: 'center' }}>
      {current && <Bubble label={startLabel} />}
      <Pressable
        onPress={() => onPress(level)}
        accessibilityRole="button"
        accessibilityLabel={level.title}
        accessibilityHint={current ? startLabel : undefined}
        accessibilityState={{ disabled: locked }}
        hitSlop={8}
        testID={`level-${level.id}`}
      >
        {({ pressed }) => (
          <View style={{ width: NODE, height: NODE, borderRadius: NODE / 2, backgroundColor: edge }}>
            <View style={{ width: NODE, height: NODE - 7, borderRadius: NODE / 2, backgroundColor: face, alignItems: 'center', justifyContent: 'center', transform: [{ translateY: pressed ? 5 : 0 }] }}>
              <View style={{ position: 'absolute', top: 6, left: 13, width: NODE - 26, height: 16, borderRadius: 10, backgroundColor: 'white', opacity: locked ? 0.25 : 0.18 }} />
              <Icon size={29} color={locked && !dark ? '#7b8695' : 'white'} strokeWidth={2.4} />
            </View>
          </View>
        )}
      </Pressable>
      {level.state === 'done' && level.icon !== 'topic' && (
        <View style={{ flexDirection: 'row', marginTop: -9, gap: -1 }} accessible accessibilityLabel={`${level.stars}/3`}>
          {[1, 2, 3].map(n => <View key={n} style={{ marginTop: n === 2 ? 3 : 0 }}><Star size={20} on={n <= level.stars} empty="#ffffff" /></View>)}
        </View>
      )}
      <Text numberOfLines={2} className="mt-0.5 text-center font-body-bold text-xs leading-tight" style={{ color: dark ? '#eafbe9' : '#123d20', opacity: locked ? 0.75 : 1 }}>{level.title}</Text>
    </View>
  )
})

/** "Start" over the level to play next; it bobs gently, the only thing on the map that moves by itself. */
function Bubble({ label }: { label: string }) {
  const still = useReducedMotion()
  const y = useSharedValue(0)
  useEffect(() => {
    if (!still) y.set(withDelay(400, withRepeat(withSequence(withTiming(-5, { duration: 700 }), withTiming(0, { duration: 700 })), -1)))
  }, [still, y])
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }))
  return (
    <Animated.View style={[{ position: 'absolute', top: -40, zIndex: 2, alignItems: 'center' }, style]} pointerEvents="none">
      <View className="rounded-xl bg-card px-3.5 py-1.5" style={{ boxShadow: '0 2px 6px rgba(18, 61, 32, 0.25)' }}><Text className="font-heading text-sm text-primary">{label}</Text></View>
      <View className="bg-card" style={{ width: 10, height: 10, marginTop: -6, transform: [{ rotate: '45deg' }] }} />
    </Animated.View>
  )
}
