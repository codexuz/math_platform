/**
 * "Continue with Telegram": Telegram's sign-in runs in the phone's browser (an auth session), then
 * the server sends the browser back to the app with a one-time code that becomes the app's token.
 */
import { useState } from 'react'
import * as Linking from 'expo-linking'
import * as WebBrowser from 'expo-web-browser'
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { TelegramMark } from '@/components/telegram-mark'
import { api, API_URL } from '@/lib/api'
import { useI18n } from '@/lib/i18n'

WebBrowser.maybeCompleteAuthSession()

export function TelegramSignIn({ onSignedIn, onError }: { onSignedIn: (token: string, onboarded: boolean) => void, onError: (message: string) => void }) {
  const { t } = useI18n()
  const [busy, setBusy] = useState(false)

  async function go() {
    setBusy(true)
    try {
      const back = Linking.createURL('auth')
      const res = await WebBrowser.openAuthSessionAsync(`${API_URL}/api/app/telegram?redirect=${encodeURIComponent(back)}`, back)
      if (res.type !== 'success') return
      const { queryParams } = Linking.parse(res.url)
      if (typeof queryParams?.code === 'string') {
        const r = await api<{ token: string, onboarded: boolean }>('/api/app/token', { body: { code: queryParams.code, device: 'mobile' } })
        onSignedIn(r.token, r.onboarded)
      } else if (queryParams?.error === 'off') {
        onError(t('login.tgOff'))
      } else if (queryParams?.error !== 'cancelled') {
        onError(t('login.tgFailed'))
      }
    } catch {
      onError(t('login.tgFailed'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Button variant="outline" size="lg" onPress={go} isDisabled={busy} testID="telegram-login">
      {busy ? <ButtonSpinner color="#1877b8" /> : <TelegramMark />}
      <ButtonText className="shrink text-base">{t('auth.telegram')}</ButtonText>
    </Button>
  )
}
