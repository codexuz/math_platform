/**
 * Lay pieces across the gap until the bridge is exactly as long. Every piece is as long as its
 * number, so a wrong bridge is visibly short or hangs over the edge.
 */
import { useState } from 'react'
import { Pressable, View } from 'react-native'
import Animated, { FadeInUp, LinearTransition } from 'react-native-reanimated'
import type { SumRound } from '@site/shared/utils/rounds'
import { Text } from '@/components/ui/text'
import { thud, tick } from '@/lib/haptics'
import { Mascot } from '@/components/mascot'
import { CardFace } from './card-face'
import { CheckBar } from './check-bar'
import type { GameProps } from './types'

const TONES = ['bg-primary', 'bg-flame', 'bg-success-strong', 'bg-telegram', 'bg-destructive']

export function SumGame({ round, onMove, done }: GameProps<SumRound>) {
  const [laid, setLaid] = useState<number[]>([])
  const [w, setW] = useState(0)
  // The gap takes 78% of the width, so a bridge that is too long can be seen to be.
  const px = (v: number) => (v / round.total) * w * 0.78
  const values = [...new Set(round.tiles.map(t => t.value))].sort((a, b) => b - a)
  const tone = (v: number) => TONES[values.indexOf(v) % TONES.length]!
  const length = laid.reduce((n, i) => n + round.tiles[i]!.value, 0)

  return (
    <View className="flex-1 justify-between">
      <View className="flex-1 justify-center">
        <View className="overflow-hidden rounded-3xl bg-sky pb-4 pt-6" onLayout={e => setW(e.nativeEvent.layout.width)}>
          <View className="px-3" style={{ height: 64, justifyContent: 'flex-end', alignItems: done?.right ? 'flex-end' : 'flex-start' }}>
            <Mascot name={done ? (done.right ? 'cheer' : 'oops') : 'mascot'} size={60} />
          </View>
          <View style={{ height: 52 }}>
            {/* The bridge, from the left bank on. */}
            <View className="absolute flex-row" style={{ left: w * 0.11, top: 0, height: 34 }} testID="bridge">
              {laid.map(i => (
                <Animated.View key={i} entering={FadeInUp.duration(180)} layout={LinearTransition.duration(180)} style={{ width: Math.max(3, px(round.tiles[i]!.value)), height: 34, padding: 1 }}>
                  <Pressable
                    disabled={!!done}
                    onPress={() => { tick(); setLaid(laid.filter(x => x !== i)) }}
                    accessibilityRole="button"
                    accessibilityLabel={round.tiles[i]!.label}
                    className={`flex-1 items-center justify-center rounded-md ${tone(round.tiles[i]!.value)}`}
                  >
                    {px(round.tiles[i]!.value) > 26 && <Text className="font-body-bold text-sm text-white" numberOfLines={1}>{round.tiles[i]!.label}</Text>}
                  </Pressable>
                </Animated.View>
              ))}
            </View>
            <View className="absolute bottom-0 left-0 rounded-tr-xl bg-island" style={{ top: 34, width: w * 0.11 }} />
            <View className="absolute bottom-0 right-0 rounded-tl-xl bg-island" style={{ top: 34, width: w * 0.11 }} />
          </View>
          <View className="flex-row bg-sea" style={{ height: 54 }}>
            <View className="bg-island" style={{ width: w * 0.11 }} />
            <View className="flex-1 items-center justify-center">
              <View className="absolute left-0 right-0 top-2 h-0.5 bg-white/60" />
              <CardFace face={{ label: round.label }} size="sm" />
            </View>
            <View className="bg-island" style={{ width: w * 0.11 }} />
          </View>
        </View>
      </View>
      <View className="gap-5">
        <View className="min-h-32 flex-row flex-wrap content-start justify-center gap-2">
          {round.tiles.map((t, i) => (
            <Pressable
              key={i}
              disabled={laid.includes(i) || !!done || length > round.total * 1.2}
              onPress={() => { thud(); setLaid([...laid, i]) }}
              accessibilityRole="button"
              accessibilityLabel={t.label}
              testID={`tile-${i}`}
              className={`h-14 min-w-14 items-center justify-center rounded-xl border-b-4 border-black/20 px-3 ${tone(t.value)} ${laid.includes(i) ? 'opacity-15' : 'active:mt-0.5 active:border-b-2'}`}
            >
              <TileLabel label={t.label} />
            </Pressable>
          ))}
        </View>
        {!done && <CheckBar ready={laid.length > 0} onClear={laid.length ? () => setLaid([]) : undefined} onCheck={() => onMove(laid)} />}
      </View>
    </View>
  )
}

function TileLabel({ label }: { label: string }) {
  const m = /^(\d+)\/(\d+)$/.exec(label)
  if (!m) return <Text className="font-heading text-lg text-white">{label}</Text>
  return (
    <View className="items-center">
      <Text className="font-heading text-base leading-tight text-white">{m[1]}</Text>
      <View className="h-0.5 w-5 bg-white" />
      <Text className="font-heading text-base leading-tight text-white">{m[2]}</Text>
    </View>
  )
}
