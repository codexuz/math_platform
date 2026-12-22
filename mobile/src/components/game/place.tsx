/** Slide the marker to where the number belongs on the line. */
import { useState } from 'react'
import { View } from 'react-native'
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import { scheduleOnRN } from 'react-native-worklets'
import { MapPin } from 'lucide-react-native'
import type { PlaceRound } from '@site/shared/utils/rounds'
import { Text } from '@/components/ui/text'
import { tick } from '@/lib/haptics'
import { Backdrop } from './backdrop'
import { CheckBar } from './check-bar'
import type { GameProps } from './types'

export function PlaceGame({ round, onMove, done }: GameProps<PlaceRound>) {
  const [w, setW] = useState(0)
  const [step, setStep] = useState<number | null>(null)
  const x = useSharedValue(0)
  const { steps } = round
  const line = Math.max(1, w - 48)
  const settle = (s: number) => {
    tick()
    setStep(s)
  }
  // Drag or tap anywhere on the strip; the marker lands on the nearest notch.
  const land = (px: number) => {
    'worklet'
    const s = Math.round((Math.min(line, Math.max(0, px)) / line) * steps)
    x.set(withSpring((s / steps) * line, { duration: 300, dampingRatio: 0.8 }))
    scheduleOnRN(settle, s)
  }
  const pan = Gesture.Pan().enabled(!done)
    .onStart((e) => { x.set(Math.min(line, Math.max(0, e.x - 24))) })
    .onUpdate((e) => { x.set(Math.min(line, Math.max(0, e.x - 24))) })
    .onEnd((e) => { land(e.x - 24) })
  const tap = Gesture.Tap().enabled(!done).onEnd((e) => { land(e.x - 24) })
  const marker = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }))
  const mids = steps % 2 === 0 ? [steps / 2] : []
  const at = (v: number) => ((v - round.from) / (round.to - round.from)) * line

  function nudge(d: number) {
    const s = Math.min(steps, Math.max(0, (step ?? 0) + d))
    x.set(withSpring((s / steps) * line, { duration: 300, dampingRatio: 0.8 }))
    settle(s)
  }

  return (
    <View className="flex-1 justify-between">
      <View className="flex-1 justify-center">
        <GestureDetector gesture={Gesture.Exclusive(pan, tap)}>
          <View
            className="h-72 justify-end overflow-hidden rounded-3xl bg-sky pb-14"
            onLayout={e => setW(e.nativeEvent.layout.width)}
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel={`${round.ends[0]} – ${round.ends[1]}`}
            accessibilityValue={{ min: 0, max: steps, now: step ?? 0 }}
            accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
            onAccessibilityAction={e => nudge(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
            testID="number-line"
          >
            <Backdrop sea={104} />
            <View style={{ marginHorizontal: 24, height: 40 }} pointerEvents="none">
              <View className="absolute left-0 right-0 rounded-full bg-foreground" style={{ top: 18, height: 5 }} />
              {Array.from({ length: steps + 1 }, (_, i) => {
                const big = i === 0 || i === steps || mids.includes(i)
                return <View key={i} className="absolute rounded-full bg-foreground" style={{ left: (i / steps) * line - 1.5, top: big ? 6 : 12, height: big ? 29 : 17, width: 3 }} />
              })}
              {[0, steps].map((i, k) => (
                <View key={i} className="absolute items-center" style={{ left: (i / steps) * line - 30, top: 40, width: 60 }}><Text className="font-body-bold text-base text-foreground">{round.ends[k]}</Text></View>
              ))}
              {done && (
                <Animated.View entering={FadeIn.duration(250)} className="absolute items-center" style={{ left: at(round.value) - 40, top: 38, width: 80 }}>
                  <View className="rounded-lg bg-success-strong px-2 py-0.5"><Text className="font-heading text-base text-white">{round.label}</Text></View>
                </Animated.View>
              )}
              <Animated.View style={[{ position: 'absolute', left: -24, top: -34 }, marker]} testID="marker">
                <MapPin size={48} color="white" fill={done ? (done.right ? '#05804a' : '#e11d48') : '#7c3aed'} strokeWidth={1.5} />
              </Animated.View>
            </View>
          </View>
        </GestureDetector>
      </View>
      {!done && <CheckBar ready={step !== null} onCheck={() => onMove(round.from + (step! / steps) * (round.to - round.from))} />}
    </View>
  )
}
