/**
 * Add weights to the right pan so both sides weigh the same. The beam is held level until the move
 * is handed in, then let go: it tips to the heavier side, or stays level.
 */
import { useEffect, useState } from 'react'
import { Pressable, View } from 'react-native'
import Animated, { FadeInUp, useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated'
import type { BalanceRound } from '@site/shared/utils/rounds'
import { Text } from '@/components/ui/text'
import { thud, tick } from '@/lib/haptics'
import { CheckBar } from './check-bar'
import type { GameProps } from './types'

const ARM = 92

export function BalanceGame({ round, onMove, done }: GameProps<BalanceRound>) {
  const [on, setOn] = useState<number[]>([])
  const right = on.reduce((n, i) => n + round.weights[i]!, round.rightValue)
  const tilt = useSharedValue(0)
  useEffect(() => {
    if (!done) return
    const diff = right - round.leftValue
    const deg = Math.sign(diff) * Math.min(14, 5 + Math.abs(diff))
    tilt.set(withDelay(150, withSpring(deg, { duration: 900, dampingRatio: 0.45 })))
  }, [done, right, round.leftValue, tilt])
  const beam = useAnimatedStyle(() => ({ transform: [{ rotate: `${tilt.get()}deg` }] }))
  const drop = (side: 1 | -1) => () => {
    'worklet'
    return { transform: [{ translateY: Math.sin((tilt.get() * Math.PI) / 180) * ARM * side }] }
  }
  const leftPan = useAnimatedStyle(drop(-1))
  const rightPan = useAnimatedStyle(drop(1))

  const pan = 'mt-1 w-36 items-center'
  return (
    <View className="flex-1 justify-between">
      <View className="flex-1 items-center justify-center">
        <View style={{ width: 320, height: 250 }}>
          <View className="absolute rounded-full bg-foreground" style={{ left: 157, top: 58, width: 6, height: 170 }} />
          <View className="absolute rounded-t-2xl bg-foreground" style={{ left: 115, top: 224, width: 90, height: 14 }} />
          <Animated.View style={[{ position: 'absolute', left: 160 - ARM, top: 58, width: ARM * 2, height: 8 }, beam]} className="rounded-full bg-primary" />
          <View className="absolute rounded-full bg-xp" style={{ left: 151, top: 53, width: 18, height: 18 }} />
          <Animated.View style={[{ position: 'absolute', left: 160 - ARM - 72, top: 66, width: 144 }, leftPan]} className="items-center">
            <View className="w-0.5 bg-muted-foreground" style={{ height: 48 }} />
            <View className="min-h-12 justify-end"><View className="rounded-xl bg-flame px-4 py-2"><Text className="font-heading text-xl text-white">{round.left}</Text></View></View>
            <View className={`${pan} h-3 rounded-b-full bg-foreground`} />
          </Animated.View>
          <Animated.View style={[{ position: 'absolute', left: 160 + ARM - 72, top: 66, width: 144 }, rightPan]} className="items-center">
            <View className="w-0.5 bg-muted-foreground" style={{ height: 48 }} />
            <View className="min-h-12 flex-row flex-wrap-reverse items-end justify-center gap-1" testID="right-pan">
              {!!round.right && <View className="rounded-xl bg-flame px-3 py-2"><Text className="font-heading text-xl text-white">{round.right}</Text></View>}
              {on.map(i => (
                <Animated.View key={i} entering={FadeInUp.duration(180)}>
                  <Pressable disabled={!!done} onPress={() => { tick(); setOn(on.filter(x => x !== i)) }} accessibilityRole="button" accessibilityLabel={String(round.weights[i])} className="rounded-xl bg-primary px-3 py-2">
                    <Text className="font-heading text-xl text-white">{round.weights[i]}</Text>
                  </Pressable>
                </Animated.View>
              ))}
            </View>
            <View className={`${pan} h-3 rounded-b-full bg-foreground`} />
          </Animated.View>
        </View>
      </View>
      <View className="gap-5">
        <View className="flex-row flex-wrap justify-center gap-3">
          {round.weights.map((n, i) => (
            <Pressable
              key={i}
              disabled={on.includes(i) || on.length >= 3 || !!done}
              onPress={() => { thud(); setOn([...on, i]) }}
              accessibilityRole="button"
              accessibilityLabel={String(n)}
              testID={`weight-${i}`}
              className={`h-14 min-w-14 items-center justify-center rounded-2xl border-b-4 border-primary-edge bg-primary px-3 ${on.includes(i) ? 'opacity-20' : 'active:mt-0.5 active:border-b-2'}`}
            >
              <Text className="font-heading text-xl text-white">{n}</Text>
            </Pressable>
          ))}
        </View>
        {!done && <CheckBar ready={on.length > 0} onClear={on.length ? () => setOn([]) : undefined} onCheck={() => onMove(on)} />}
      </View>
    </View>
  )
}
