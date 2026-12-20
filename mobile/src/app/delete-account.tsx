/**
 * Deleting the account inside the app (required by Google Play and the App Store): what goes,
 * a typed confirmation, then the account and everything in it is deleted and the app signs out.
 */
import { useState } from 'react'
import { Alert, KeyboardAvoidingView, Platform, Pressable, View } from 'react-native'
import { router } from 'expo-router'
import { Trash2, X } from 'lucide-react-native'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Input, InputField } from '@/components/ui/input'
import { Button, ButtonIcon, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { Screen } from '@/components/screen'
import { Mascot } from '@/components/mascot'
import { api, ApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useI18n } from '@/lib/i18n'

export default function DeleteAccount() {
  const { t } = useI18n()
  const { signOut } = useAuth()
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const word = t('del.word')
  const ok = typed.trim().toLowerCase() === word.toLowerCase()

  async function remove() {
    if (!ok) return
    setBusy(true)
    setError(null)
    try {
      await api('/api/me', { method: 'DELETE', body: { confirm: true } })
      await signOut({ remote: false })
      if (Platform.OS === 'web') globalThis.alert?.(t('del.deleted'))
      else Alert.alert(t('del.deleted'))
    } catch (e) {
      const code = e instanceof ApiError ? e.code : 'generic'
      setError(code === 'offline' ? t('common.offline') : t(`err.${code}`) === `err.${code}` ? t('err.generic') : t(`err.${code}`))
      setBusy(false)
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 bg-background">
      <Screen edges={['top', 'bottom']}>
        <View className="flex-row justify-end">
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={t('del.cancel')} className="h-10 w-10 items-center justify-center rounded-full bg-muted">
            <X size={20} color="#6b6880" />
          </Pressable>
        </View>
        <View className="items-center gap-2">
          <Mascot name="oops" size={120} />
          <Heading size="xl" className="text-center">{t('del.title')}</Heading>
          <Text className="text-center text-muted-foreground">{t('del.desc')}</Text>
        </View>
        <View className="gap-3 rounded-2xl bg-muted p-4">
          {(['progress', 'rewards', 'tutor', 'signins'] as const).map(k => (
            <View key={k} className="flex-row gap-3">
              <X size={16} color="#e11d48" style={{ marginTop: 2 }} />
              <Text className="flex-1 text-sm text-foreground">{t(`del.what.${k}`)}</Text>
            </View>
          ))}
        </View>
        <Text className="text-sm text-muted-foreground">{t('del.final')}</Text>
        <View className="gap-2">
          <Text className="font-body-semibold text-sm text-foreground">{t('del.type', { word })}</Text>
          <Input><InputField value={typed} onChangeText={setTyped} autoCapitalize="none" autoCorrect={false} testID="delete-confirm" /></Input>
        </View>
        {error && <Text className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</Text>}
        <Button variant="destructive" size="lg" isDisabled={!ok || busy} onPress={remove} testID="delete-go">
          {busy ? <ButtonSpinner color="white" /> : <ButtonIcon as={Trash2} />}
          <ButtonText>{t('del.confirm')}</ButtonText>
        </Button>
        <Button variant="ghost" onPress={() => router.back()}><ButtonText>{t('del.cancel')}</ButtonText></Button>
      </Screen>
    </KeyboardAvoidingView>
  )
}
