/**
 * Sign in: phone number + a code from the Telegram bot, or Telegram's own sign-in. There is no
 * separate sign-up: a first sign-in makes the account and the onboarding questions follow.
 */
import { useState } from 'react'
import { KeyboardAvoidingView, Linking, Platform, Pressable, View } from 'react-native'
import { Button, ButtonText } from '@/components/ui/button'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Screen } from '@/components/screen'
import { Mascot } from '@/components/mascot'
import { PhoneCode } from '@/components/phone-code'
import { Loading } from '@/components/state'
import { TelegramSignIn } from '@/components/telegram-sign-in'
import { LanguageSwitch } from '@/components/language-switch'
import { API_URL } from '@/lib/api'
import { useApi } from '@/lib/use-api'
import { useAuth } from '@/lib/auth'
import { useI18n } from '@/lib/i18n'

export default function Login() {
  const { t } = useI18n()
  const { signIn } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const { data: providers, error: unreachable, loading, reload } = useApi<{ phone: boolean, telegram: boolean, telegramWidget: unknown }>('/api/auth/providers')
  const telegram = !!(providers?.telegram || providers?.telegramWidget)

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 bg-background">
      <Screen edges={['top', 'bottom']}>
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <View className="h-9 w-9 items-center justify-center rounded-xl bg-primary">
              <Text className="font-heading text-xl text-white">π</Text>
            </View>
            <Text className="font-heading text-xl text-foreground">Math<Text className="font-heading text-xl text-primary">mee</Text></Text>
          </View>
          <LanguageSwitch />
        </View>

        <View className="items-center rounded-3xl bg-secondary px-6 pb-6 pt-4">
          <Mascot name="wave" size={150} />
          <Text className="mt-2 text-center text-base text-secondary-foreground">{t('login.welcome')}</Text>
        </View>

        <View className="gap-1">
          <Heading size="2xl">{t('auth.loginTitle')}</Heading>
          <Text className="text-muted-foreground">{t('auth.loginDesc')}</Text>
        </View>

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
        {providers?.phone && <PhoneCode onSignedIn={signIn} />}
        {providers?.phone && telegram && (
          <View className="flex-row items-center gap-3">
            <View className="h-px flex-1 bg-border" />
            <Text className="text-sm text-muted-foreground">{t('auth.or')}</Text>
            <View className="h-px flex-1 bg-border" />
          </View>
        )}
        {telegram && <TelegramSignIn onSignedIn={signIn} onError={setError} />}
        {providers && !providers.phone && !telegram && <Text className="text-muted-foreground">{t('auth.noSignIn')}</Text>}

        {__DEV__ && providers && !telegram && (
          <Text className="rounded-xl bg-muted p-3 text-sm text-muted-foreground" testID="telegram-off">Development only: {API_URL} has no Telegram sign-in set up, so its button is hidden. Add the Client ID and secret there in admin → Sign-in.</Text>
        )}

        <Text className="text-sm text-muted-foreground">{t('auth.firstTime')}</Text>
        <Pressable onPress={() => { void Linking.openURL(`${API_URL}/privacy`) }} className="min-h-11 justify-center self-start" accessibilityRole="link" testID="privacy">
          <Text className="text-sm text-primary underline">{t('priv.title')}</Text>
        </Pressable>
      </Screen>
    </KeyboardAvoidingView>
  )
}
