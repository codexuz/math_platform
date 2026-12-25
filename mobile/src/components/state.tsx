/** Loading and error states for a screen's data. */
import { ActivityIndicator, View } from 'react-native'
import { Text } from '@/components/ui/text'
import { Button, ButtonText } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n'
import { Mascot } from './mascot'

export function Loading() {
  return <View className="items-center py-16"><ActivityIndicator color="#7c3aed" size="large" /></View>
}

export function Failed({ code, onRetry }: { code: string, onRetry: () => void }) {
  const { t } = useI18n()
  // A site whose first course is not published yet: nothing went wrong, and trying again will not help.
  if (code === 'no_courses') return <Empty text={t('map.empty')} />
  return (
    <View className="items-center gap-3 py-12">
      <Mascot name="oops" size={112} />
      <Text className="text-center text-muted-foreground">{code === 'offline' ? t('common.offline') : t('err.generic')}</Text>
      <Button variant="outline" size="sm" onPress={onRetry}><ButtonText>{t('common.retry')}</ButtonText></Button>
    </View>
  )
}

export function Empty({ text }: { text: string }) {
  return (
    <View className="items-center gap-3 py-12">
      <Mascot name="empty" size={120} />
      <Text className="text-center text-muted-foreground">{text}</Text>
    </View>
  )
}

/** What went wrong with something the learner just did; read out as it appears. */
export function Notice({ text, testID }: { text: string | null, testID?: string }) {
  if (!text) return null
  return <View accessibilityLiveRegion="polite" testID={testID}><Text className="text-sm text-destructive">{text}</Text></View>
}
