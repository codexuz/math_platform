/** The iPhone app's only way in: Apple's own button, as its rules ask, in the shape of ours. */
import { useState } from 'react'
import { ActivityIndicator, useColorScheme, View } from 'react-native'
import * as AppleAuthentication from 'expo-apple-authentication'
import { ApiError } from '@/lib/api'
import { withApple } from '@/lib/apple'
import { useI18n } from '@/lib/i18n'

export function AppleSignIn({ onSignedIn, onError }: { onSignedIn: (token: string, onboarded: boolean) => void, onError: (message: string | null) => void }) {
  const { t } = useI18n()
  const dark = useColorScheme() === 'dark'
  const [busy, setBusy] = useState(false)

  async function go() {
    if (busy) return
    setBusy(true)
    onError(null)
    try {
      const r = await withApple<{ token: string, onboarded: boolean }>()
      if (r) return onSignedIn(r.token, r.onboarded)
    } catch (e) {
      onError(e instanceof ApiError && e.code === 'offline' ? t('common.offline') : t('login.appleFailed'))
    }
    setBusy(false)
  }

  return (
    <View className="justify-center">
      <AppleAuthentication.AppleAuthenticationButton
        buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
        buttonStyle={dark ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
        cornerRadius={12}
        style={{ width: '100%', height: 52, opacity: busy ? 0.4 : 1 }}
        onPress={() => { void go() }}
        testID="apple-login"
      />
      {busy && <View className="absolute self-center" pointerEvents="none"><ActivityIndicator color="#7c3aed" /></View>}
    </View>
  )
}
