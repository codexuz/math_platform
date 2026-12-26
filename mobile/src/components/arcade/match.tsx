/** The two sides of a tug-of-war match and the rope between them. */
import { useEffect, useState } from 'react'
import { View } from 'react-native'
import { Image } from 'expo-image'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { Bot, UserRound } from 'lucide-react-native'
import { tugKnot, type TugPlayer } from '@site/shared/utils/arcade'
import { Text } from '@/components/ui/text'

const PULLERS = require('../../../assets/img/games/pullers.webp')
/** The learner is violet, the rival blue, like the two on the rope. */
const TINT = { left: '#7c3aed', right: '#2563eb' }

export const Pullers = ({ width }: { width: number }) => <Image source={PULLERS} style={{ width, height: (width * 149) / 360 }} contentFit="contain" accessibilityIgnoresInvertColors />

export function Player({ player, name, score, side }: { player: TugPlayer | null, name: string, score?: number, side: 'left' | 'right' }) {
  return (
    <View className="w-26 items-center gap-1">
      <View className="h-13 w-13 items-center justify-center rounded-full bg-secondary" style={{ borderWidth: 3, borderColor: TINT[side] }} aria-hidden>
        {player?.bot ? <Bot size={26} color={TINT[side]} /> : player?.avatar ? <Text style={{ fontSize: 26, lineHeight: 34 }}>{player.avatar}</Text> : <UserRound size={26} color={TINT[side]} />}
      </View>
      <Text numberOfLines={1} className="font-body-bold text-sm leading-tight text-foreground">{name}</Text>
      {score !== undefined && <Text className={`font-heading ${side === 'left' ? 'text-primary' : ''}`} style={{ fontSize: 28, lineHeight: 34, ...(side === 'right' ? { color: '#3b82f6' } : {}) }} testID={side === 'left' ? 'mine' : 'theirs'}>{score}</Text>}
    </View>
  )
}

export function Rope({ mine, theirs }: { mine: number, theirs: number }) {
  const [width, setWidth] = useState(0)
  const knot = tugKnot(mine, theirs)
  const at = useSharedValue(0.5)
  useEffect(() => { at.set(withTiming(knot, { duration: 500, easing: Easing.bezier(0.23, 1, 0.32, 1) })) }, [knot, at])
  // Narrow enough that neither puller leaves the box when the other is far ahead.
  const wide = Math.min(280, width * 0.74)
  const pull = useAnimatedStyle(() => ({ transform: [{ translateX: (at.get() - 0.5) * 0.34 * wide }] }))
  const share = useAnimatedStyle(() => ({ width: `${Math.min(92, Math.max(8, (1 - at.get()) * 100))}%` }))
  return (
    <View onLayout={e => setWidth(e.nativeEvent.layout.width)} aria-hidden>
      <View className="items-center overflow-hidden">
        <View className="absolute bottom-0 top-0 w-0.5 bg-border" />
        <Animated.View style={pull}><Pullers width={wide} /></Animated.View>
      </View>
      <View className="mt-2 h-2.5 flex-row overflow-hidden rounded-full" style={{ gap: 2 }}>
        <Animated.View style={[share, { backgroundColor: TINT.left }]} />
        <View className="flex-1" style={{ backgroundColor: TINT.right }} />
      </View>
    </View>
  )
}
