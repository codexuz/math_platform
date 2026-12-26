/** Right or wrong: a card to swipe to the right or to the left, or to answer with the buttons. */
import { useState } from 'react'
import { View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { Check, X } from 'lucide-react-native'
import type { ClaimItem } from '@site/shared/utils/arcade'
import { Label } from '@/components/game/label'
import { Button, ButtonText } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { useI18n } from '@/lib/i18n'
import type { Done } from './pick'

/** How far a card is dragged before letting go answers. */
const FAR = 100

export function Claim({ item, done, onMove }: { item: ClaimItem, done: Done, onMove: (v: number) => void }) {
  const { t } = useI18n()
  const dx = useSharedValue(0)
  const [lean, setLean] = useState(0)
  const pan = Gesture.Pan()
    .runOnJS(true)
    .enabled(!done)
    .activeOffsetX([-12, 12])
    .failOffsetY([-24, 24])
    .onUpdate((e) => {
      dx.set(e.translationX)
      const to = Math.abs(e.translationX) > 24 ? Math.sign(e.translationX) : 0
      if (to !== lean) setLean(to)
    })
    .onEnd((e) => { if (Math.abs(e.translationX) >= FAR) onMove(e.translationX > 0 ? 1 : 0) })
    .onFinalize(() => {
      dx.set(withTiming(0, { duration: 180 }))
      setLean(0)
    })
  const card = useAnimatedStyle(() => ({ transform: [{ translateX: dx.get() }, { rotate: `${dx.get() / 24}deg` }] }))
  const edge = done ? (done.right ? 'border-success bg-success-soft' : 'border-destructive bg-destructive/10') : lean > 0 ? 'border-success bg-card' : lean < 0 ? 'border-destructive bg-card' : 'border-border bg-card'
  return (
    <View className="flex-1 gap-3">
      <View className="flex-1 justify-center">
        <GestureDetector gesture={pan}>
          <Animated.View style={card} testID="claim" className={`min-h-52 w-full max-w-sm items-center justify-center gap-2.5 self-center rounded-3xl border-2 border-b-4 p-5 ${edge}`}>
            <Label label={item.text} size={item.text.length > 24 ? 21 : 28} font="font-heading" center />
            {!!item.sub && <Text className="text-center text-lg text-muted-foreground">{item.sub}</Text>}
            {!!done && !done.right && (
              <View className="rounded-xl bg-card px-3 py-2" accessibilityLiveRegion="polite" testID="fix"><Label label={item.right ? t('games.wasRight') : t('games.was', { text: item.fix })} size={16} center /></View>
            )}
          </Animated.View>
        </GestureDetector>
      </View>
      <View className="flex-row gap-3">
        <Button size="lg" variant="destructive" className="flex-1 px-2" onPress={() => { if (!done) onMove(0) }} testID="say-wrong"><X size={20} color="white" strokeWidth={3} /><ButtonText>{t('games.wrong')}</ButtonText></Button>
        <Button size="lg" variant="positive" className="flex-1 px-2" onPress={() => { if (!done) onMove(1) }} testID="say-right"><Check size={20} color="white" strokeWidth={3} /><ButtonText>{t('games.right')}</ButtonText></Button>
      </View>
    </View>
  )
}
