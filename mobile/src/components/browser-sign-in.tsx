/**
 * "Continue with Telegram" and "Continue with Google": the sign-in runs in the phone's browser (an auth session), then
 * the server sends the browser back to the app with a one-time code that becomes the app's token.
 */
import { useState } from 'react'
import * as Linking from 'expo-linking'
import * as WebBrowser from 'expo-web-browser'
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { GoogleMark } from '@/components/google-mark'
import { TelegramMark } from '@/components/telegram-mark'
import { api, API_URL } from '@/lib/api'
import { useI18n } from '@/lib/i18n'

WebBrowser.maybeCompleteAuthSession()

export function BrowserSignIn({ way, onSignedIn, onError }: { way: 'telegram' | 'google', onSignedIn: (token: string, onboarded: boolean) => void, onError: (message: string) => void }) {
  const { t } = useI18n()
  const [busy, setBusy] = useState(false)
  const google = way === 'google'
  const off = t(google ? 'login.googleOff' : 'login.tgOff')
  const failed = t(google ? 'login.googleFailed' : 'login.tgFailed')

  async function go() {
    setBusy(true)
    try {
      const back = Linking.createURL('auth')
      const res = await WebBrowser.openAuthSessionAsync(`${API_URL}/api/app/${way}?redirect=${encodeURIComponent(back)}`, back)
      if (res.type !== 'success') return
      const { queryParams } = Linking.parse(res.url)
      if (typeof queryParams?.code === 'string') {
        const r = await api<{ token: string, onboarded: boolean }>('/api/app/token', { body: { code: queryParams.code, device: 'mobile' } })
        onSignedIn(r.token, r.onboarded)
      } else if (queryParams?.error === 'off') {
        onError(off)
      } else if (queryParams?.error !== 'cancelled') {
        onError(failed)
      }
    } catch {
      onError(failed)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Button variant="outline" size="lg" onPress={go} isDisabled={busy} testID={`${way}-login`}>
      {busy ? <ButtonSpinner color="#1877b8" /> : google ? <GoogleMark /> : <TelegramMark />}
      <ButtonText className="shrink text-base">{t(google ? 'auth.continueGoogle' : 'auth.telegram')}</ButtonText>
    </Button>
  )
}
