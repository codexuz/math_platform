/** Sets or changes the password for the iPhone app. */
import { useState } from 'react'
import { passwordProblem } from '@site/shared/utils/password'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { PasswordField } from '@/components/password-field'
import { Sheet } from '@/components/sheet'
import { api, ApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useI18n } from '@/lib/i18n'

export function PasswordSheet({ open, onClose }: { open: boolean, onClose: () => void }) {
  const { t } = useI18n()
  const { me } = useAuth()
  return (
    <Sheet open={open} onClose={onClose}>
      <Heading size="xl">{t(me?.password ? 'pw.changeTitle' : 'pw.setTitle')}</Heading>
      <Text className="text-base text-muted-foreground">{t('pw.what')}</Text>
      <Fields onClose={onClose} />
    </Sheet>
  )
}

function Fields({ onClose }: { onClose: () => void }) {
  const { t } = useI18n()
  const { me, refreshMe } = useAuth()
  const [current, setCurrent] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<{ at: 'current' | 'password', text: string } | null>(null)

  async function save() {
    if (busy) return
    if (me?.password && !current) return setError({ at: 'current', text: t('err.password_empty') })
    const problem = passwordProblem(password, me?.phone)
    if (problem) return setError({ at: 'password', text: t(`err.password_${problem}`) })
    setBusy(true)
    setError(null)
    try {
      await api('/api/me/password', { method: 'PUT', body: { password, current: current || undefined } })
      await refreshMe()
      onClose()
    } catch (e) {
      const code = e instanceof ApiError ? e.code : 'generic'
      const text = t(`err.${code}`)
      setError({ at: code === 'bad_current' ? 'current' : 'password', text: code === 'offline' ? t('common.offline') : text === `err.${code}` ? t('err.generic') : text })
      setBusy(false)
    }
  }

  return (
    <>
      {me?.password && <PasswordField id="password-current" label={t('pw.current')} hint={t('pw.forgotHelp')} value={current} onChange={(v) => { setCurrent(v); setError(null) }} invalid={error?.at === 'current'} />}
      <PasswordField id="password-new" label={t('pw.new')} hint={t('pw.rule')} value={password} onChange={(v) => { setPassword(v); setError(null) }} onEnter={save} invalid={error?.at === 'password'} fresh />
      {error && <Text className="text-sm text-destructive" testID="password-error">{error.text}</Text>}
      <Button size="lg" onPress={save} isDisabled={busy} testID="password-save">{busy ? <ButtonSpinner color="white" /> : <ButtonText>{t('profile.save')}</ButtonText>}</Button>
    </>
  )
}
