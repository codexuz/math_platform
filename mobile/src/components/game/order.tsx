/** Put words into a sentence, or numbers from the smallest. Tapped pieces go up onto the lines; tapped again, they come back. */
import { useState } from 'react'
import { Pressable, View } from 'react-native'
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated'
import type { OrderRound } from '@site/shared/utils/rounds'
import { Text } from '@/components/ui/text'
import { thud, tick } from '@/lib/haptics'
import { CheckBar } from './check-bar'
import { Label } from './label'
import { tile } from './tile'
import type { GameProps } from './types'

/** One line of pieces with the rule under it. */
const LINE = 60

export function OrderGame({ round, onMove, done }: GameProps<OrderRound>) {
  const [placed, setPlaced] = useState<number[]>([])
  const [lines, setLines] = useState(2)
  const numbers = round.ask === 'ascending'
  const way = round.rtl ? 'flex-row-reverse' : 'flex-row'
  return (
    <View className="flex-1 justify-between gap-5">
      <View className="gap-5">
        <View>
          <View className="absolute inset-0" aria-hidden>
            {Array.from({ length: lines }, (_, i) => <View key={i} className={`border-b-2 ${done ? (done.right ? 'border-success' : 'border-destructive') : 'border-border'}`} style={{ height: LINE }} />)}
          </View>
          <View className={`${way} flex-wrap content-start gap-x-2 px-1 ${numbers ? 'justify-center' : ''}`} style={{ minHeight: LINE * 2 }} onLayout={e => setLines(Math.max(2, Math.round(e.nativeEvent.layout.height / LINE)))} testID="slots">
            {placed.map((i, k) => (
              <Animated.View key={i} entering={FadeIn.duration(120)} layout={LinearTransition.duration(150)} className="flex-row items-center gap-2" style={{ height: LINE }}>
                {numbers && k > 0 && <Text className="font-body-bold text-xl text-muted-foreground" aria-hidden>{'<'}</Text>}
                <Pressable disabled={!!done} onPress={() => { tick(); setPlaced(placed.filter(x => x !== i)) }} accessibilityRole="button" accessibilityLabel={round.tiles[i]} className={`min-h-12 justify-center px-3.5 ${tile(done ? (done.right ? 'ok' : 'bad') : 'plain')}`}>
                  <Label label={round.tiles[i]!} size={numbers ? 16 : 18} />
                </Pressable>
              </Animated.View>
            ))}
          </View>
        </View>
        <View className={`${way} flex-wrap justify-center gap-2`}>
          {round.tiles.map((x, i) => {
            const used = placed.includes(i)
            return (
              <Pressable
                key={i}
                disabled={used || !!done}
                onPress={() => { thud(); setPlaced([...placed, i]) }}
                accessibilityRole="button"
                accessibilityLabel={x}
                accessibilityState={{ disabled: used || !!done }}
                testID={`tile-${i}`}
                className={`min-h-12 justify-center px-4 ${used ? 'rounded-xl border-2 border-b-4 border-transparent bg-muted' : `${tile('plain')} active:opacity-70`}`}
              >
                <View className={used ? 'opacity-0' : ''}><Label label={x} size={18} /></View>
              </Pressable>
            )
          })}
        </View>
      </View>
      {!done && <CheckBar ready={numbers ? placed.length === round.tiles.length : placed.length > 0} onClear={placed.length ? () => setPlaced([]) : undefined} onCheck={() => onMove(placed)} />}
    </View>
  )
}
