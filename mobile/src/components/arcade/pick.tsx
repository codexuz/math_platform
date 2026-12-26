/**
 * One of a few answers. In the rain the question falls towards them and has to be answered before it
 * lands; otherwise it stands above them. The screen gives every question a component of its own, so
 * a drop starts with it.
 */
import { useEffect, useRef, useState } from 'react'
import { Pressable, View } from 'react-native'
import Animated, { cancelAnimation, Easing, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import type { ArcadeMove, PickItem } from '@site/shared/utils/arcade'
import { Label } from '@/components/game/label'
import { tile } from '@/components/game/tile'
import { Text } from '@/components/ui/text'

export type Done = { move: ArcadeMove, right: boolean } | null

export function Pick({ item, done, fall, onMove }: { item: PickItem, done: Done, /** Milliseconds the question takes to land. */ fall?: number, onMove: (i: number) => void }) {
  const two = item.options.length === 2
  const grid = !!fall || two
  const look = (i: number) => (!done ? 'plain' : i === item.right ? 'ok' : i === done.move ? 'bad' : 'off')
  return (
    <View className="flex-1 gap-3">
      {fall
        ? <Drop text={item.show} fall={fall} done={done} onLand={() => onMove(-1)} />
        : (
            <View className="min-h-28 flex-1 items-center justify-center gap-1" testID="ask">
              <Label label={item.show} size={item.show.length > 14 ? 24 : 36} font="font-heading" center />
              {!!item.sub && <Text className="text-center text-lg text-muted-foreground">{item.sub}</Text>}
            </View>
          )}
      <View className={grid ? 'flex-row flex-wrap justify-between gap-y-2.5' : 'gap-2.5'}>
        {item.options.map((o, i) => (
          <Pressable key={i} onPress={() => { if (!done) onMove(i) }} accessibilityRole="button" testID={`option-${i}`} className={`${tile(look(i))} items-center justify-center px-3 py-1.5 active:opacity-80 ${two ? 'min-h-18' : 'min-h-13'}`} style={grid ? { width: '48.5%' } : undefined}>
            <Text className="text-center font-body-bold text-lg leading-tight text-foreground">{o.label}</Text>
            {!!o.sub && <Text className="text-center text-sm leading-tight text-muted-foreground">{o.sub}</Text>}
          </Pressable>
        ))}
      </View>
    </View>
  )
}

function Drop({ text, fall, done, onLand }: { text: string, fall: number, done: Done, onLand: () => void }) {
  const still = useReducedMotion()
  const [room, setRoom] = useState(0)
  const [height, setHeight] = useState(52)
  const down = useSharedValue(0)
  const landed = useRef(onLand)
  useEffect(() => { landed.current = onLand })
  useEffect(() => {
    if (done) { cancelAnimation(down); return }
    // Kept from the first drop on: a question falls once.
    down.set(withTiming(1, { duration: fall, easing: Easing.linear, reduceMotion: ReduceMotion.Never }))
    const timer = setTimeout(() => landed.current(), fall)
    return () => clearTimeout(timer)
  }, [done, down, fall])
  const drop = useAnimatedStyle(() => ({ transform: [{ translateY: (still ? 0.4 : down.get()) * Math.max(0, room - height) }] }))
  // Without motion the time left is a bar.
  const bar = useAnimatedStyle(() => ({ width: `${(1 - down.get()) * 100}%` }))
  return (
    <View className="min-h-56 flex-1 overflow-hidden rounded-2xl bg-secondary" onLayout={e => setRoom(e.nativeEvent.layout.height)}>
      <Animated.View style={drop} className="items-center px-4" onLayout={e => setHeight(e.nativeEvent.layout.height)} testID="ask">
        <View className={`rounded-2xl border-2 bg-card px-5 py-2.5 ${!done ? 'border-primary/40' : done.right ? 'border-success' : 'border-destructive'}`}><Label label={text} size={20} font="font-heading" center /></View>
      </Animated.View>
      {still && <Animated.View style={bar} className="absolute bottom-0 left-0 h-2 bg-primary" />}
    </View>
  )
}
