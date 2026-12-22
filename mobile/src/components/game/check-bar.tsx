/** The button that hands in a move, with one to start the move over. */
import { View } from 'react-native'
import { Eraser } from 'lucide-react-native'
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n'

export function CheckBar({ ready, onCheck, onClear }: { ready: boolean, onCheck: () => void, onClear?: () => void }) {
  const { t } = useI18n()
  return (
    <View className="flex-row gap-3">
      {onClear && <Button variant="outline" size="lg" onPress={onClear} accessibilityLabel={t('play.undo')} testID="clear"><ButtonIcon as={Eraser} /></Button>}
      <Button variant="positive" size="lg" className="flex-1" isDisabled={!ready} onPress={onCheck} testID="check"><ButtonText>{t('play.check')}</ButtonText></Button>
    </View>
  )
}
