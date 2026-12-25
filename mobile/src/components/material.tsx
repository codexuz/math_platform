/** What an exercise's questions are about: a recording that stays above them, or a text that takes turns with them. */
import { Pressable, View } from 'react-native'
import type { MaterialView } from '@site/shared/utils/attempts'
import { AudioPlayer } from '@/components/audio-player'
import { Fold } from '@/components/fold'
import { MathText } from '@/components/math-text'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { tick } from '@/lib/haptics'
import { useI18n } from '@/lib/i18n'

export type Side = 'text' | 'questions'

export function Material({ material: m, attempt }: { material: MaterialView, /** The try, to count plays for; none while looking back. */ attempt?: number }) {
  const { t } = useI18n()
  return (
    <View className="gap-3" testID="material">
      {!!m.title && !m.audio && <Heading size="xl" className="leading-tight">{m.title}</Heading>}
      {!!m.audio && <AudioPlayer url={m.audio} label={m.title ?? t('task.listen')} limit={attempt && m.plays ? { plays: m.plays, key: `plays-${attempt}` } : undefined} />}
      {!!m.transcript && <Fold label={t('les.transcript')}><Text className="text-base leading-7 text-foreground">{m.transcript}</Text></Fold>}
      {!!m.passage && <MathText text={m.passage} />}
    </View>
  )
}

/** Text | Questions. */
export function Sides({ side, onChange }: { side: Side, onChange: (s: Side) => void }) {
  const { t } = useI18n()
  return (
    <View className="flex-row rounded-2xl bg-muted p-1" accessibilityRole="tablist">
      {(['text', 'questions'] as const).map(s => (
        <Pressable key={s} onPress={() => { tick(); onChange(s) }} accessibilityRole="tab" accessibilityState={{ selected: side === s }} testID={`side-${s}`} className={`h-11 flex-1 items-center justify-center rounded-xl ${side === s ? 'bg-card' : ''}`}>
          <Text className={`font-body-bold text-base ${side === s ? 'text-secondary-foreground' : 'text-muted-foreground'}`}>{t(`task.${s}`)}</Text>
        </Pressable>
      ))}
    </View>
  )
}
