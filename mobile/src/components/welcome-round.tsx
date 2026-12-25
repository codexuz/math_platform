/**
 * The small round on a welcome page, on a white card: the missing number, the meaning of a word, or
 * the chest at the end of a unit. A right answer stays; a wrong one turns red for a moment.
 */
import { useEffect, useRef, useState } from 'react'
import { Pressable, View } from 'react-native'
import { Image } from 'expo-image'
import { Check } from 'lucide-react-native'
import Animated, { ZoomIn } from 'react-native-reanimated'
import { WELCOME_SUM, welcomeWord, type WelcomeKey } from '@site/shared/utils/welcome'
import { Text } from '@/components/ui/text'
import { Block } from '@/components/map/block'
import { Chest } from '@/components/map/chest'
import { ART } from '@/components/mascot'
import { cheer, oops } from '@/lib/haptics'
import { useI18n } from '@/lib/i18n'

export type RoundState = 'ask' | 'wrong' | 'right'
const COINS = [{ left: -14, top: 6 }, { left: 34, top: -16 }, { right: -14, top: 8 }]

export function WelcomeRound({ page, small, state, onState }: { page: WelcomeKey, small: boolean, state: RoundState, onState: (s: RoundState) => void }) {
  const { t, locale } = useI18n()
  const [bad, setBad] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const right = state === 'right'

  function pick(v: string, answer: string) {
    if (right) return
    clearTimeout(timer.current)
    if (v === answer) {
      setBad(null)
      cheer()
      return onState('right')
    }
    setBad(v)
    oops()
    onState('wrong')
    timer.current = setTimeout(() => {
      setBad(null)
      onState('ask')
    }, 900)
  }
  const tile = (v: string, answer: string, size: string, text: string, label?: string, id = v) => (
    <Pressable
      key={v}
      disabled={right}
      onPress={() => pick(v, answer)}
      accessibilityRole="button"
      accessibilityLabel={label}
      className={`${size} items-center justify-center rounded-2xl border-2 border-b-4 active:border-b-2 ${right && v === answer ? 'border-success bg-success-soft' : bad === v ? 'border-destructive bg-destructive/10' : 'border-border bg-card'}`}
      testID={`welcome-pick-${id}`}
    >
      <Text className={text}>{v}</Text>
    </Pressable>
  )

  if (page === 'sum') {
    const { have, all, picks, answer } = WELCOME_SUM
    return (
      <View className={`items-center ${small ? 'gap-4' : 'gap-6'}`}>
        <Text className="font-heading text-3xl text-foreground">
          {have} + <Text className={`font-heading text-3xl ${right ? 'text-success-strong' : 'text-primary'}`}>{right ? answer : '?'}</Text> = {all}
        </Text>
        <View className={`flex-row ${small ? 'gap-1' : 'gap-1.5'}`} aria-hidden>
          {Array.from({ length: all }, (_, i) => (
            i < have
              ? <View key={i} className="h-7 w-7 rounded-lg bg-primary" />
              : right
                ? <Animated.View key={`r${i}`} entering={ZoomIn.delay((i - have) * 90)}><View className="h-7 w-7 rounded-lg bg-success" /></Animated.View>
                : <View key={i} className="h-7 w-7 rounded-lg border-2 border-dashed border-primary/40" />
          ))}
        </View>
        <View className="flex-row gap-3">
          {picks.map(n => tile(String(n), String(answer), 'h-16 w-16', 'font-heading text-2xl text-foreground'))}
        </View>
      </View>
    )
  }

  if (page === 'word') {
    const { word, picks, answer } = welcomeWord(locale)
    return (
      <View className={`items-center ${small ? 'gap-4' : 'gap-6'}`}>
        <Text className="font-heading text-4xl text-foreground">{word}</Text>
        <View className="gap-2" style={{ width: 256 }}>
          {picks.map((e, i) => tile(e, answer, small ? 'h-11' : 'h-13', 'font-body-semibold text-lg text-foreground', undefined, String(i + 1)))}
        </View>
      </View>
    )
  }

  return (
    <View className={`items-center ${small ? '' : 'gap-2'}`}>
      <View className="flex-row" aria-hidden>
        {[0, 1, 2].map(i => (
          <View key={i} style={{ width: 88, height: 84, alignItems: 'center', justifyContent: 'center', transform: [{ scale: 0.75 }] }}>
            <Block tone="done" icon={Check} dark={false} pressed={false} />
          </View>
        ))}
      </View>
      <Pressable
        disabled={right}
        onPress={() => { cheer(); onState('right') }}
        accessibilityRole="button"
        accessibilityLabel={t('welcome.chest.ask')}
        className="active:opacity-80"
        testID="welcome-chest"
      >
        <Chest state={right ? 'taken' : 'ready'} size={small ? 92 : 112} />
        {right && COINS.map((at, i) => (
          <Animated.View key={i} entering={ZoomIn.delay(i * 90)} style={{ position: 'absolute', ...at }}>
            <Image source={ART.coin} style={{ width: 36, height: 36 }} contentFit="contain" />
          </Animated.View>
        ))}
      </Pressable>
    </View>
  )
}
