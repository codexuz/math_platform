/**
 * Sign in. On iPhones only with Apple; elsewhere a phone number + a code from the Telegram bot,
 * Telegram's own sign-in, or Google. There is no separate sign-up: a first sign-in makes the account
 * and the onboarding questions follow.
 */
import { useState, type ReactNode } from 'react'
import { Linking, Pressable, View } from 'react-native'
import { Button, ButtonText } from '@/components/ui/button'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Screen } from '@/components/screen'
import { AppleSignIn } from '@/components/apple-sign-in'
import { Brand } from '@/components/brand'
import { PhoneCode } from '@/components/phone-code'
import { Loading } from '@/components/state'
import { BrowserSignIn } from '@/components/browser-sign-in'
import { LanguageSwitch } from '@/components/language-switch'
import { API_URL } from '@/lib/api'
import { useApi } from '@/lib/use-api'
import { useAuth } from '@/lib/auth'
import { useI18n } from '@/lib/i18n'
import { APPLE_ONLY } from '@/lib/ways'

export default function Login() {
  return APPLE_ONLY ? <Apple /> : <AllWays />
}

function Apple() {
  const { t } = useI18n()
  const { signIn } = useAuth()
  const [error, setError] = useState<string | null>(null)
  return (
    <Frame title={t('auth.title')} sub={t('login.appleSub')}>
      {error && <Text className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive" testID="login-error">{error}</Text>}
      <AppleSignIn onSignedIn={signIn} onError={setError} />
    </Frame>
  )
}

/** What both kinds of login share: the brand, the language, a title and the privacy policy. */
function Frame({ title, sub, children }: { title: string, sub?: string, children: ReactNode }) {
  const { t } = useI18n()
  return (
    <Screen fields edges={['top', 'bottom']}>
      <View className="flex-row items-center justify-between">
        <Brand />
        <LanguageSwitch />
      </View>
      <View className="mt-8 gap-2">
        <Heading size="2xl">{title}</Heading>
        {sub && <Text className="text-base text-muted-foreground">{sub}</Text>}
      </View>
      {children}
      <Pressable onPress={() => { void Linking.openURL(`${API_URL}/privacy`) }} className="mt-auto min-h-11 justify-center self-center px-3" accessibilityRole="link" testID="privacy">
        <Text className="text-sm text-muted-foreground">{t('priv.title')}</Text>
      </Pressable>
    </Screen>
  )
}

/** Phone + code, Telegram and Google, whichever the server has on. */
function AllWays() {
  const { t } = useI18n()
  const { signIn } = useAuth()
  const [step, setStep] = useState<'phone' | 'code'>('phone')
  const [error, setError] = useState<string | null>(null)
  const { data: providers, error: unreachable, loading, reload } = useApi<{ phone: boolean, telegram: boolean, telegramWidget: unknown, google?: boolean }>('/api/auth/providers')
  const telegram = !!(providers?.telegram || providers?.telegramWidget)
  const others = telegram || !!providers?.google

  return (
    <Frame title={step === 'code' ? t('auth.codeTitle') : t('auth.title')} sub={step === 'phone' && providers?.phone ? t('auth.desc') : undefined}>
      {error && <Text className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive" testID="login-error">{error}</Text>}

      {/* The server says which ways in are on. Without an answer there is nothing to show, so say so. */}
      {!providers && loading && <Loading />}
      {!providers && !loading && unreachable && (
        <View className="items-center gap-3 rounded-2xl border-2 border-border p-5" testID="login-unreachable">
          <Text className="text-center text-base text-foreground">{t('login.unreachable')}</Text>
          <Text className="text-center text-sm text-muted-foreground">{API_URL}</Text>
          <Button variant="outline" onPress={() => reload()} testID="retry"><ButtonText>{t('common.retry')}</ButtonText></Button>
        </View>
      )}
      {providers?.phone && <PhoneCode onSignedIn={signIn} onStep={setStep} />}
      {step === 'phone' && providers?.phone && others && (
        <View className="flex-row items-center gap-3">
          <View className="h-px flex-1 bg-border" />
          <Text className="text-sm text-muted-foreground">{t('auth.or')}</Text>
          <View className="h-px flex-1 bg-border" />
        </View>
      )}
      {step === 'phone' && others && (
        <View className="gap-3">
          {telegram && <BrowserSignIn way="telegram" onSignedIn={signIn} onError={setError} />}
          {providers?.google && <BrowserSignIn way="google" onSignedIn={signIn} onError={setError} />}
        </View>
      )}
      {providers && !providers.phone && !others && <Text className="text-muted-foreground">{t('auth.noSignIn')}</Text>}

      {__DEV__ && providers && !telegram && (
        <Text className="rounded-xl bg-muted p-3 text-sm text-muted-foreground" testID="telegram-off">Development only: {API_URL} has no Telegram sign-in set up, so its button is hidden. Add the Client ID and secret there in admin → Sign-in.</Text>
      )}
    </Frame>
  )
}
