/**
 * The first thing a newcomer sees, once: three pages to swipe through, each with a small round of the
 * real exercises. Nothing needs an answer, and those with an account go straight to signing in.
 */
import { useRef, useState } from 'react'
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaView } from 'react-native-safe-area-context'
import { WELCOME, type WelcomeKey } from '@site/shared/utils/welcome'
import { Text } from '@/components/ui/text'
import { Button, ButtonText } from '@/components/ui/button'
import { Brand } from '@/components/brand'
import { LanguageSwitch } from '@/components/language-switch'
import { Mascot, type Art } from '@/components/mascot'
import { WelcomeRound, type RoundState } from '@/components/welcome-round'
import { tick } from '@/lib/haptics'
import { useAuth } from '@/lib/auth'
import { useI18n } from '@/lib/i18n'

const BOTA: Record<WelcomeKey, Art> = { sum: 'wave', word: 'read', chest: 'flag' }

export default function Welcome() {
  const { t } = useI18n()
  const { welcomed } = useAuth()
  const { width, height } = useWindowDimensions()
  const pages = useRef<React.ComponentRef<typeof ScrollView>>(null)
  const [at, setAt] = useState(0)
  const [state, setState] = useState<Record<WelcomeKey, RoundState>>({ sum: 'ask', word: 'ask', chest: 'ask' })
  const last = at === WELCOME.length - 1
  const small = height < 700

  function go(i: number) {
    if (i >= WELCOME.length) return void welcomed(true)
    tick()
    setAt(i)
    pages.current?.scrollTo({ x: i * width, animated: true })
  }
  const says = (k: WelcomeKey) => (state[k] === 'right' ? (k === 'chest' ? t('welcome.opened') : t('fb.praise1')) : state[k] === 'wrong' ? t('welcome.wrong') : t(`welcome.${k}.ask`))

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-brand" testID="welcome">
      <StatusBar style="light" />
      <View className="h-14 flex-row items-center justify-between px-5">
        <Brand onBrand />
        <LanguageSwitch onBrand />
      </View>

      <ScrollView
        ref={pages}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={32}
        onScroll={e => setAt(Math.max(0, Math.min(WELCOME.length - 1, Math.round(e.nativeEvent.contentOffset.x / width))))}
        className="flex-1"
      >
        {WELCOME.map((k, i) => (
          <ScrollView
            key={k}
            style={{ width }}
            contentContainerClassName="grow justify-center px-5 py-2"
            showsVerticalScrollIndicator={false}
            // Pages out of sight are not read out.
            aria-hidden={i !== at}
          >
            <View className="w-full max-w-md self-center">
              <View className="z-10 flex-row items-end pl-3">
                <View style={{ marginBottom: -12 }}>
                  <Mascot name={state[k] === 'right' ? 'cheer' : BOTA[k]} size={small ? 76 : 112} />
                </View>
                <View className={`${small ? 'mb-4' : 'mb-9'} ml-1 shrink rounded-2xl bg-white px-4 py-2.5`}>
                  <View className="absolute bottom-3 h-3 w-3 rounded-[3px] bg-white" style={{ left: -5, transform: [{ rotate: '45deg' }] }} />
                  <Text className="font-body-bold text-base text-[#16112b]" aria-live="polite">{says(k)}</Text>
                </View>
              </View>
              <View className="items-center justify-center rounded-3xl bg-card px-4" style={{ height: small ? 204 : 268 }}>
                <WelcomeRound page={k} small={small} state={state[k]} onState={s => setState(v => ({ ...v, [k]: s }))} />
              </View>
              <Text className={`${small ? 'mt-3' : 'mt-6'} font-heading text-2xl text-white`} role="heading">{t(`welcome.${k}.title`)}</Text>
              <Text className="mt-1 min-h-12 text-base text-white/90">{t(`welcome.${k}.text`)}</Text>
            </View>
          </ScrollView>
        ))}
      </ScrollView>

      <View className="gap-1 px-5 pb-2">
        <View className="mb-2 flex-row justify-center">
          {WELCOME.map((k, i) => (
            <Pressable
              key={k}
              onPress={() => go(i)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityState={{ selected: i === at }}
              accessibilityLabel={t('welcome.page', { n: i + 1, total: WELCOME.length })}
              className="px-2 py-3"
              testID={`welcome-dot-${i + 1}`}
            >
              <View className={`h-2 rounded-full ${i === at ? 'w-6 bg-white' : 'w-2 bg-white/45'}`} />
            </Pressable>
          ))}
        </View>
        <Button size="lg" className="border-[#cfc4f5] bg-white" onPress={() => go(at + 1)} testID="welcome-go">
          <ButtonText className="text-[#6d28d9]">{last ? t('welcome.start') : t('welcome.next')}</ButtonText>
        </Button>
        <Button variant="link" className="min-h-12" onPress={() => welcomed(false)} testID="welcome-have">
          <ButtonText className="text-white">{t('welcome.have')}</ButtonText>
        </Button>
      </View>
    </SafeAreaView>
  )
}
