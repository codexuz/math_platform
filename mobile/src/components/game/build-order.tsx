/** Put letters, characters or words in order. */
import { useState } from 'react'
import { Pressable, View } from 'react-native'
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated'
import type { SpellRound } from '@site/shared/utils/rounds'
import { Text } from '@/components/ui/text'
import { thud, tick } from '@/lib/haptics'
import { CheckBar } from './check-bar'
import type { GameProps } from './types'

export function OrderGame({ round, onMove, done }: GameProps<SpellRound>) {
  const [placed, setPlaced] = useState<number[]>([])
  const words = round.ask === 'sentence'
  const tile = `items-center justify-center rounded-xl border-2 border-b-4 border-border bg-card ${words ? 'h-12 px-4' : 'h-14 min-w-12 px-2'}`
  const label = `font-heading text-foreground ${words ? 'text-lg' : 'text-2xl'}`
  return (
    <View className="flex-1 justify-between">
      <View className="flex-1 justify-center">
        <View style={round.rtl ? { flexDirection: 'row-reverse' } : undefined} className={`min-h-20 flex-row flex-wrap content-center items-center justify-center gap-1.5 rounded-3xl border-2 border-dashed p-4 ${done ? (done.right ? 'border-success bg-success-soft' : 'border-destructive bg-destructive/10') : 'border-border bg-muted'}`} testID="slots">
          {placed.map(i => (
            <Animated.View key={i} entering={FadeIn.duration(120)} layout={LinearTransition.duration(150)}>
              <Pressable disabled={!!done} onPress={() => { tick(); setPlaced(placed.filter(x => x !== i)) }} accessibilityRole="button" accessibilityLabel={round.tiles[i]} className={tile}>
                <Text className={label}>{round.tiles[i]}</Text>
              </Pressable>
            </Animated.View>
          ))}
        </View>
      </View>
      <View className="gap-5">
        <View style={round.rtl ? { flexDirection: 'row-reverse' } : undefined} className="min-h-32 flex-row flex-wrap content-start justify-center gap-2">
          {round.tiles.map((x, i) => (
            <Pressable
              key={i}
              disabled={placed.includes(i) || !!done}
              onPress={() => { thud(); setPlaced([...placed, i]) }}
              accessibilityRole="button"
              accessibilityLabel={x}
              testID={`tile-${i}`}
              className={`${tile} ${placed.includes(i) ? 'opacity-20' : 'active:mt-0.5 active:border-b-2'}`}
            >
              <Text className={label}>{x}</Text>
            </Pressable>
          ))}
        </View>
        {!done && <CheckBar ready={placed.length > 0} onClear={placed.length ? () => setPlaced([]) : undefined} onCheck={() => onMove(placed)} />}
      </View>
    </View>
  )
}
