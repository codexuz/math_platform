/**
 * Things drift down over the sea on parachutes; tap every right one. Nothing is lost by being slow: what drifts
 * away comes round again. One clock on the UI thread moves them all. With reduced motion they
 * stand still in a grid.
 */
import { useEffect, useRef, useState } from 'react'
import { useWindowDimensions, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import { scheduleOnRN } from 'react-native-worklets'
import type { CatchRound } from '@site/shared/utils/rounds'
import { oops, thud } from '@/lib/haptics'
import Svg, { Path } from 'react-native-svg'
import { Backdrop } from './backdrop'
import { CardFace } from './card-face'
import type { GameProps } from './types'

/** A card with its parachute. */
const SIZE = 116
const CANOPIES = ['#7c3aed', '#f97316', '#0ea5a4', '#e11d48', '#2563eb']

export function CatchGame({ round, onMove, done }: GameProps<CatchRound>) {
  const { width } = useWindowDimensions()
  const still = useReducedMotion()
  const [box, setBox] = useState({ w: Math.min(width, 520) - 40, h: 0 })
  const [caught, setCaught] = useState<number[]>([])
  const [missed, setMissed] = useState<number[]>([])
  const taps = useRef<number[]>([])
  const clock = useSharedValue(0)
  useEffect(() => {
    if (!still) clock.set(withRepeat(withTiming(1, { duration: 11000, easing: Easing.linear }), -1))
  }, [clock, still])

  const wide = round.drops.some(d => d.label.length > 6)
  const lanes = wide ? 3 : 4
  const need = round.drops.filter(d => d.ok).length

  function tap(i: number) {
    if (done || taps.current.includes(i)) return
    taps.current.push(i)
    if (round.drops[i]!.ok) {
      thud()
      const next = [...caught, i]
      setCaught(next)
      if (next.length === need) onMove(taps.current)
    } else {
      oops()
      setMissed(m => [...m, i])
    }
  }

  return (
    <View className="flex-1 gap-3">
      <View className="flex-row justify-center gap-2" accessible accessibilityLabel={`${caught.length}/${need}`}>
        {Array.from({ length: need }, (_, i) => <View key={i} className={`h-4 w-4 rounded-full border-2 ${i < caught.length ? 'border-success bg-success' : 'border-border bg-card'}`} />)}
      </View>
      <View
        className={`flex-1 overflow-hidden rounded-3xl bg-sky ${still ? 'flex-row flex-wrap content-center justify-center gap-3' : ''}`}
        onLayout={e => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      >
        <Backdrop />
        {box.h > 0 && round.drops.map((d, i) => (
          <Drop
            key={i} index={i} count={round.drops.length} lanes={lanes} box={box} clock={clock} still={still} onTap={tap}
            hidden={caught.includes(i)} bad={missed.includes(i)} label={d.label || d.emoji || ''} ok={d.ok}
          >
            <CardFace face={d} size={(d.emoji || d.image) && !d.label ? 'md' : 'sm'} />
          </Drop>
        ))}
      </View>
    </View>
  )
}

function Drop({ index, count, lanes, box, clock, still, hidden, bad, ok, label, onTap, children }: {
  index: number, count: number, lanes: number, box: { w: number, h: number }, clock: SharedValue<number>, still: boolean
  hidden: boolean, bad: boolean, ok: boolean, label: string, onTap: (i: number) => void, children: React.ReactNode
}) {
  const lane = box.w / lanes
  // Each lane's drops are spread evenly over the clock, and lanes are out of step with each other.
  const inLane = Math.ceil((count - (index % lanes)) / lanes)
  const phase = Math.floor(index / lanes) / inLane + ((index % lanes) * 0.37)
  const travel = box.h + SIZE
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: ((clock.get() + phase) % 1) * travel - SIZE }] }))
  const tap = Gesture.Tap().maxDuration(1000).onStart(() => { scheduleOnRN(onTap, index) })
  if (hidden) return null
  return (
    <GestureDetector gesture={tap}>
      <Animated.View
        accessible
        accessibilityRole="button"
        accessibilityLabel={label}
        onAccessibilityTap={() => onTap(index)}
        testID={`drop-${ok ? 'ok' : 'no'}-${index}`}
        style={[{ width: lane - 10, alignItems: 'center', opacity: bad ? 0.45 : 1 }, still ? null : { position: 'absolute', top: 0, left: (index % lanes) * lane + 5 }, still ? null : style]}
      >
        <Svg width={60} height={42} viewBox="0 0 60 42">
          <Path d="M4 23L24 42M56 23L36 42M20 22l7 20M40 22l-7 20" stroke="#6b6880" strokeWidth={1.4} />
          <Path d="M2 24C2 9 14 1 30 1s28 8 28 23c-5-4-10-4-14 0-4-4-10-5-14-5s-10 1-14 5c-4-4-9-4-14 0z" fill={CANOPIES[index % CANOPIES.length]} />
          <Path d="M16 24C17 11 23 1 30 1s13 10 14 23c-4-4-10-5-14-5s-10 1-14 5z" fill="white" opacity={0.35} />
        </Svg>
        <View className={`min-h-16 w-full items-center justify-center rounded-2xl border-2 border-b-4 px-1 py-1.5 ${bad ? 'border-destructive bg-card' : 'border-border bg-card'}`}>{children}</View>
      </Animated.View>
    </GestureDetector>
  )
}
