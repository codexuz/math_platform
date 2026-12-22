/**
 * Phone number + the code from the Telegram bot, as on the website's login. A number the bot
 * knows gets the code in Telegram at once; otherwise the student opens the bot, presses Start and
 * shares the number, and the bot answers with the code. Six digits are sent as soon as they are in.
 */
import { useEffect, useRef, useState } from 'react'
import { Linking, TextInput, View } from 'react-native'
import { Send } from 'lucide-react-native'
import { Text } from '@/components/ui/text'
import { Button, ButtonIcon, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { Input, InputField } from '@/components/ui/input'
import { Icon } from '@/components/ui/icon'
import { Flag } from '@/components/flag'
import { api, ApiError } from '@/lib/api'
import { useI18n } from '@/lib/i18n'
import { groupPhone, normalizePhone } from '@site/shared/utils/phone'

export function PhoneCode({ onSignedIn, onStep }: { onSignedIn: (token: string, onboarded: boolean) => void, onStep?: (step: 'phone' | 'code') => void }) {
  const { t } = useI18n()
  const [phone, setPhone] = useState('')
  const [step, setStepHere] = useState<'phone' | 'code'>('phone')
  const setStep = (s: 'phone' | 'code') => {
    setStepHere(s)
    onStep?.(s)
  }
  const [sent, setSent] = useState(false)
  const [link, setLink] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [wait, setWait] = useState(0)
  const codeRef = useRef<React.ComponentRef<typeof TextInput>>(null)

  useEffect(() => {
    if (wait <= 0) return
    const id = setTimeout(() => setWait(w => w - 1), 1000)
    return () => clearTimeout(id)
  }, [wait])

  const message = (e: unknown) => {
    const c = e instanceof ApiError ? e.code : 'generic'
    if (c === 'offline') return t('common.offline')
    return t(`err.${c}`) === `err.${c}` ? t('err.generic') : t(`err.${c}`)
  }

  async function requestCode() {
    if (busy) return
    if (!normalizePhone(phone)) return setError(t('otp.bad'))
    setBusy(true)
    setError(null)
    try {
      const r = await api<{ sent: boolean, link: string | null }>('/api/auth/otp/start', { body: { phone } })
      setSent(r.sent)
      setLink(r.link)
      setStep('code')
      setCode('')
      setWait(60)
      setTimeout(() => codeRef.current?.focus(), 300)
    } catch (e) {
      setError(message(e))
    } finally {
      setBusy(false)
    }
  }

  async function verify(digits: string) {
    setBusy(true)
    setError(null)
    try {
      const r = await api<{ token: string, onboarded: boolean }>('/api/auth/otp/verify', { body: { phone, code: digits, app: true, device: 'mobile' } })
      onSignedIn(r.token, r.onboarded)
    } catch (e) {
      setCode('')
      setError(e instanceof ApiError && e.status === 401 ? t('otp.wrong') : message(e))
    } finally {
      setBusy(false)
    }
  }

  function onCode(v: string) {
    const d = v.replace(/\D/g, '').slice(0, 6)
    setCode(d)
    if (d.length === 6) void verify(d)
  }

  if (step === 'phone') {
    return (
      <View className="gap-3">
        <Text className="font-body-semibold text-sm text-foreground">{t('auth.phone')}</Text>
        <Input className="min-h-14" isInvalid={!!error}>
          <Flag code="uz" />
          <Text className="font-body-medium text-base text-muted-foreground">+998</Text>
          <InputField
            value={phone}
            onChangeText={(v) => {
              setPhone(groupPhone(v))
              setError(null)
            }}
            placeholder="90 123 45 67"
            className="min-w-0"
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            returnKeyType="next"
            onSubmitEditing={requestCode}
            testID="otp-phone"
          />
        </Input>
        {error && <Text className="text-sm text-destructive">{error}</Text>}
        <Button size="lg" onPress={requestCode} isDisabled={busy} testID="otp-get">
          {busy ? <ButtonSpinner color="white" /> : <ButtonText>{t('otp.getCode')}</ButtonText>}
        </Button>
      </View>
    )
  }

  return (
    <View className="gap-4">
      <View className="flex-row items-center gap-3">
        <Text className="font-body-semibold text-base text-foreground">+998 {phone}</Text>
        <Button variant="link" className="min-h-11 px-0" onPress={() => { setStep('phone'); setError(null) }} testID="otp-change">
          <ButtonText>{t('otp.change')}</ButtonText>
        </Button>
      </View>
      {sent
        ? (
            <View className="flex-row items-start gap-3 rounded-2xl bg-success-soft p-4" testID="otp-sent">
              <Icon as={Send} className="mt-0.5 h-5 w-5 text-success-strong" />
              <Text className="flex-1 text-sm text-success-strong">{t('otp.sent')}</Text>
            </View>
          )
        : (
            <View className="gap-3 rounded-2xl border border-border bg-card p-4" testID="otp-bot">
              {[t('otp.step1'), t('otp.step2'), t('otp.step3')].map((s, i) => (
                <View key={i} className="flex-row gap-3">
                  <View className="h-6 w-6 items-center justify-center rounded-full bg-secondary">
                    <Text className="font-body-bold text-xs text-secondary-foreground">{i + 1}</Text>
                  </View>
                  <Text className="flex-1 text-sm text-foreground">{s}</Text>
                </View>
              ))}
              {link && (
                <Button variant="telegram" onPress={() => Linking.openURL(link)} testID="otp-open-bot">
                  <ButtonIcon as={Send} />
                  <ButtonText>{t('login.openBot')}</ButtonText>
                </Button>
              )}
            </View>
          )}

      <Text className="font-body-semibold text-sm text-foreground">{t('otp.code')}</Text>
      <TextInput
        ref={codeRef}
        value={code}
        onChangeText={onCode}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={6}
        editable={!busy}
        placeholder="••••••"
        placeholderTextColor="#b8b5c8"
        className="min-h-14 rounded-xl border-2 border-transparent bg-input px-4 text-center font-body-bold text-2xl tracking-[12px] text-foreground focus:border-primary"
        testID="otp-code"
      />
      {error && <Text className="text-sm text-destructive">{error}</Text>}

      <Button variant="link" className="min-h-11 self-start px-0" isDisabled={wait > 0 || busy} onPress={requestCode} testID="otp-resend">
        <ButtonText className="text-muted-foreground">{wait > 0 ? t('otp.resendIn', { s: wait }) : t('otp.resend')}</ButtonText>
      </Button>
    </View>
  )
}
