/** Drag the card into its basket, or tap the basket. */
import { useRef, useState } from 'react'
import { Pressable, View } from 'react-native'
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import { scheduleOnRN } from 'react-native-worklets'
import { Check, X } from 'lucide-react-native'
import type { Face, SortRound } from '@site/shared/utils/rounds'
import { Text } from '@/components/ui/text'
import { WordPicture } from '@/components/word-picture'
import { useI18n } from '@/lib/i18n'
import { thud } from '@/lib/haptics'
import { CardFace } from './card-face'
import type { GameProps } from './types'

export function SortGame({ round, onMove, done }: GameProps<SortRound>) {
  const { t } = useI18n()
  const [moves, setMoves] = useState<number[]>([])
  const [w, setW] = useState(320)
  const sent = useRef(false)
  const at = moves.length
  const name = (b: string) => (b.startsWith('=') ? b.slice(1) : t(`bins.${b}`))

  function put(bin: number) {
    if (done || sent.current || at >= round.cards.length) return
    thud()
    const next = [...moves, bin]
    setMoves(next)
    if (next.length === round.cards.length) {
      sent.current = true
      onMove(next)
    }
  }

  return (
    <View className="flex-1" onLayout={e => setW(e.nativeEvent.layout.width)}>
      <View className="z-10 flex-1 items-center justify-center">
        {at < round.cards.length && <DragCard key={at} face={round.cards[at]!} width={w} bins={round.bins.length} onDrop={put} />}
        <Text className="absolute top-0 text-sm text-muted-foreground">{Math.min(at + 1, round.cards.length)}/{round.cards.length}</Text>
      </View>
      <View className="flex-row gap-3">
        {round.bins.map((b, k) => (
          <Pressable key={b} disabled={!!done} onPress={() => put(k)} accessibilityRole="button" accessibilityLabel={name(b)} testID={`bin-${k}`} className="min-h-56 flex-1 rounded-3xl border-2 border-b-8 border-border bg-sand p-2 active:opacity-80">
            <Text className="py-1 text-center font-body-bold text-base text-foreground">{name(b)}</Text>
            <View className="flex-1 flex-row flex-wrap content-start justify-center gap-1.5">
              {moves.map((m, i) => (m === k
                ? (
                    <Animated.View key={i} entering={FadeIn.duration(150)} className={`flex-row items-center gap-1 rounded-lg border px-2 py-1 ${done ? (round.cards[i]!.bin === k ? 'border-success bg-success-soft' : 'border-destructive bg-destructive/10') : 'border-border bg-card'}`}>
                      <WordPicture image={round.cards[i]!.image} emoji={round.cards[i]!.emoji} size={22} radius={4} />
                      <Text className="text-sm text-foreground">{round.cards[i]!.label}</Text>
                      {done && (round.cards[i]!.bin === k ? <Check size={12} color="#05804a" /> : <X size={12} color="#e11d48" />)}
                    </Animated.View>
                  )
                : null))}
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  )
}

function DragCard({ face, width, bins, onDrop }: { face: Face, width: number, bins: number, onDrop: (bin: number) => void }) {
  const x = useSharedValue(0)
  const y = useSharedValue(0)
  const pan = Gesture.Pan()
    .onUpdate((e) => { x.set(e.translationX); y.set(e.translationY) })
    .onEnd((e) => {
      const flick = e.velocityY > 600
      if (e.translationY > 70 || flick) {
        const place = Math.min(bins - 1, Math.max(0, Math.floor(((width / 2 + e.translationX + (flick ? e.velocityX * 0.1 : 0)) / width) * bins)))
        scheduleOnRN(onDrop, place)
      } else {
        x.set(withSpring(0, { duration: 400, dampingRatio: 0.8, velocity: e.velocityX }))
        y.set(withSpring(0, { duration: 400, dampingRatio: 0.8, velocity: e.velocityY }))
      }
    })
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }, { translateY: y.get() }, { rotate: `${x.get() / 18}deg` }] }))
  return (
    <GestureDetector gesture={pan}>
      <Animated.View entering={FadeIn.duration(180)}>
        <Animated.View style={style} testID="sort-card" className="min-h-36 min-w-36 items-center justify-center rounded-3xl border-2 border-b-8 border-border bg-card px-5 py-4">
          <CardFace face={face} size="lg" />
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  )
}
