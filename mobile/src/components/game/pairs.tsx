/** Match the pictures with their words. A wrong pair springs back; the first try is what counts. */
import { useRef, useState } from 'react'
import { Pressable, View } from 'react-native'
import type { Face, PairsRound } from '@site/shared/utils/rounds'
import { speak } from '@/lib/speech'
import { oops, thud, tick } from '@/lib/haptics'
import { CardFace } from './card-face'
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
        className={`min-h-20 flex-1 items-center justify-center rounded-2xl border-2 border-b-4 px-2 ${ok ? 'border-success bg-success-soft opacity-50' : bad ? 'border-destructive bg-destructive/10' : on ? 'border-primary bg-secondary' : 'border-border bg-card'}`}
      >
        <CardFace face={face} size={side === 'l' ? 'md' : 'sm'} />
      </Pressable>
    )
  }
  return (
    <View className="flex-1 justify-center gap-3">
      {round.left.map((f, i) => (
        <View key={i} className="flex-row gap-3">
          {cell('l', i, f)}
          {cell('r', i, round.right[i]!)}
        </View>
      ))}
    </View>
  )
}
