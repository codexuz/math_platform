/**
 * The iPhone app's way in: a phone number and a password, to log in or to sign up. A forgotten
 * password, or an account made on the website without one, is sorted out in the website's profile.
 */
import { useState } from 'react'
import { Linking, View } from 'react-native'
import { ExternalLink } from 'lucide-react-native'
import { normalizePhone } from '@site/shared/utils/phone'
import { passwordProblem } from '@site/shared/utils/password'
import { Text } from '@/components/ui/text'
import { Button, ButtonIcon, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { PasswordField } from '@/components/password-field'
import { PhoneField } from '@/components/phone-field'
import { api, API_URL, ApiError } from '@/lib/api'
import { useI18n } from '@/lib/i18n'

export type PasswordMode = 'login' | 'register'

export function PasswordSignIn({ mode, onMode, onSignedIn }: { mode: PasswordMode, onMode: (m: PasswordMode) => void, onSignedIn: (token: string, onboarded: boolean) => void }) {
  const { t } = useI18n()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [help, setHelp] = useState(false)
  const [error, setError] = useState<{ at: 'phone' | 'password' | 'both', text: string } | null>(null)
  const fresh = mode === 'register'

  function turn(m: PasswordMode) {
    onMode(m)
    setPassword('')
    setHelp(false)
    setError(null)
  }

  async function go() {
    if (busy) return
    if (!normalizePhone(phone)) return setError({ at: 'phone', text: t('otp.bad') })
    const problem = fresh ? passwordProblem(password, normalizePhone(phone)) : password ? null : 'empty'
    if (problem) return setError({ at: 'password', text: t(`err.password_${problem}`) })
    setBusy(true)
    setError(null)
    try {
      const r = await api<{ token: string, onboarded: boolean }>(`/api/auth/password/${mode}`, { body: { phone, password, device: 'ios' } })
      onSignedIn(r.token, r.onboarded)
    } catch (e) {
      const code = e instanceof ApiError ? e.code : 'generic'
      if (code === 'phone_taken') {
        turn('login')
        setHelp(true)
      }
      const text = t(`err.${code}`)
      setError({ at: code === 'bad_password' ? 'both' : 'phone', text: code === 'offline' ? t('common.offline') : text === `err.${code}` ? t('err.generic') : text })
      setBusy(false)
    }
  }

  return (
    <View className="gap-4">
      <View className="gap-2">
        <PhoneField value={phone} onChange={(v) => { setPhone(v); setError(null) }} invalid={!!error && error.at !== 'password'} account />
      </View>
      <PasswordField
        key={mode}
        id="password"
        label={t('pw.password')}
        hint={fresh ? t('pw.rule') : undefined}
        value={password}
        onChange={(v) => { setPassword(v); setError(null) }}
        onEnter={go}
        invalid={!!error && error.at !== 'phone'}
        fresh={fresh}
      />
      {error && <Text className="text-sm text-destructive" testID="password-error">{error.text}</Text>}
      <Button size="lg" onPress={go} isDisabled={busy} testID="password-go">
        {busy ? <ButtonSpinner color="white" /> : <ButtonText>{t(fresh ? 'pw.register' : 'auth.loginTitle')}</ButtonText>}
      </Button>

      {!fresh && !help && (
        <Button variant="link" className="min-h-11 self-center px-0" onPress={() => setHelp(true)} testID="password-forgot">
          <ButtonText>{t('pw.forgot')}</ButtonText>
        </Button>
      )}
      {!fresh && help && (
        <View className="gap-3 rounded-xl bg-muted p-3.5" testID="password-help">
          <Text className="text-sm text-foreground">{t('pw.forgotHelp')}</Text>
          <Button variant="outline" onPress={() => { void Linking.openURL(`${API_URL}/login?next=/app/profile`) }}>
            <ButtonIcon as={ExternalLink} />
            <ButtonText>{t('profile.website')}</ButtonText>
          </Button>
        </View>
      )}

      <View className="flex-row flex-wrap items-center justify-center gap-x-2 border-t border-border pt-3">
        <Text className="text-base text-muted-foreground">{t(fresh ? 'pw.have' : 'pw.none')}</Text>
        <Button variant="link" className="min-h-11 px-0" onPress={() => turn(fresh ? 'login' : 'register')} testID="password-turn">
          <ButtonText>{t(fresh ? 'auth.loginTitle' : 'pw.register')}</ButtonText>
        </Button>
      </View>
    </View>
  )
}
