/** Match each card on the left with its one on the right. A wrong pair comes back; the first try is what counts. */
import { useRef, useState } from 'react'
import { Pressable, View } from 'react-native'
import type { Face, PairsRound } from '@site/shared/utils/rounds'
import { speak } from '@/lib/speech'
import { oops, thud, tick } from '@/lib/haptics'
import { CardFace } from './card-face'
import { tile } from './tile'
import type { GameProps } from './types'

export function PairsGame({ round, onMove, done }: GameProps<PairsRound>) {
  const tries = useRef<[number, number][]>([])
  const [picked, setPicked] = useState<{ side: 'l' | 'r', i: number } | null>(null)
  const [matched, setMatched] = useState<number[]>([])
  const [miss, setMiss] = useState<[number, number] | null>(null)

  function tap(side: 'l' | 'r', i: number) {
    if (done || miss) return
    if (side === 'r') speak(round.right[i]!.say)
    if (!picked || picked.side === side) {
      tick()
      return setPicked({ side, i })
    }
    const l = side === 'l' ? i : picked.i
    const r = side === 'r' ? i : picked.i
    tries.current.push([l, r])
    setPicked(null)
    if (round.right[r]!.of !== l) {
      oops()
      setMiss([l, r])
      setTimeout(() => setMiss(null), 600)
      return
    }
    thud()
    const next = [...matched, l]
    setMatched(next)
    if (next.length === round.left.length) onMove(tries.current)
  }

  const cell = (side: 'l' | 'r', i: number, face: Face) => {
    const of = side === 'l' ? i : round.right[i]!.of
    const ok = matched.includes(of)
    const on = picked?.side === side && picked.i === i
    const bad = !!miss && miss[side === 'l' ? 0 : 1] === i
    return (
      <Pressable
        key={side}
        disabled={ok}
        onPress={() => tap(side, i)}
        accessibilityRole="button"
        accessibilityState={{ selected: on, disabled: ok }}
        accessibilityLabel={face.label || face.emoji}
        testID={`${side}-${of}`}
        className={`min-h-16 flex-1 items-center justify-center px-2 py-1.5 ${tile(ok ? 'ok' : bad ? 'bad' : on ? 'on' : 'plain')} ${ok ? 'opacity-60' : ''}`}
      >
        <CardFace face={face} />
      </Pressable>
    )
  }
  return (
    <View className="flex-1 gap-2.5">
      {round.left.map((f, i) => (
        <View key={i} className="flex-row gap-2.5">
          {cell('l', i, f)}
          {cell('r', i, round.right[i]!)}
        </View>
      ))}
    </View>
  )
}
