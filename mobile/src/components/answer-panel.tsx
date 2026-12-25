/** What slides up after an answer: right or not, the right answer, the solution, and Continue. */
import { useState } from 'react'
import { ScrollView, useWindowDimensions, View } from 'react-native'
import Animated, { Easing, SlideInDown } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Check, CheckCheck, Lightbulb, Send, X, type LucideIcon } from 'lucide-react-native'
import type { Marked } from '@site/shared/utils/attempts'
import type { PublicQuestion } from '@site/shared/utils/bank'
import { MathText } from '@/components/math-text'
import { Report } from '@/components/report'
import { Text } from '@/components/ui/text'
import { Button, ButtonIcon, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n'

const LOOK = {
  sent: { panel: 'bg-secondary', ink: 'text-secondary-foreground', mark: 'bg-primary', icon: Send, button: 'default' },
  right: { panel: 'bg-success-soft', ink: 'text-success-strong', mark: 'bg-success-deep', icon: Check, button: 'positive' },
  partly: { panel: 'bg-flame-soft', ink: 'text-flame-strong', mark: 'bg-flame', icon: CheckCheck, button: 'default' },
  wrong: { panel: 'bg-destructive/10', ink: 'text-destructive', mark: 'bg-destructive', icon: X, button: 'destructive' },
} as const satisfies Record<string, { panel: string, ink: string, mark: string, icon: LucideIcon, button: string }>

export function AnswerPanel({ result: r, question, last, busy, onNext }: { result: Marked, question: PublicQuestion, last: boolean, busy: boolean, onNext: () => void }) {
  const { t } = useI18n()
  const { bottom } = useSafeAreaInsets()
  const { height } = useWindowDimensions()
  const [solution, setSolution] = useState(false)
  // Where the options themselves turn green, writing the answer out again says nothing new.
  const spell = !r.waiting && !r.correct && !!r.answer && !r.key
  const tone = r.waiting ? 'sent' : r.correct ? 'right' : r.share > 0 ? 'partly' : 'wrong'
  const look = LOOK[tone]
  const title = r.waiting ? t('task.sent') : r.correct ? t(`fb.praise${(question.id % 4) + 1}`) : r.share > 0 ? t('prac.partly') : t('fb.wrong')
  return (
    // The page's own colour under the tint: the panel stands over the question.
    <View className="bg-background" accessibilityLiveRegion="polite">
      <Animated.View entering={SlideInDown.duration(240).easing(Easing.bezier(0.23, 1, 0.32, 1))} className={look.panel} style={{ paddingBottom: Math.max(bottom, 16) }} testID={`feedback-${tone}`}>
        <View className="w-full max-w-xl gap-4 self-center px-5 pt-4">
          <View className="flex-row items-center gap-3">
            <View className={`h-9 w-9 items-center justify-center rounded-full ${look.mark}`}><look.icon size={20} color="white" strokeWidth={3} /></View>
            <Text className={`min-w-0 flex-1 font-heading text-xl leading-tight ${look.ink}`}>{title}</Text>
            {!!r.xp && <Text className="font-heading text-lg text-foreground">+{r.xp} XP</Text>}
            <Report questionId={question.id} />
          </View>
          {(r.waiting || spell || solution) && (
            <ScrollView style={{ maxHeight: Math.round(height * 0.3) }} contentContainerClassName="gap-3" alwaysBounceVertical={false}>
              {r.waiting && <Text className="text-base text-foreground">{t('task.sentSub')}</Text>}
              {spell && (
                <View className="gap-0.5" testID="right-answer">
                  <Text className="text-sm text-foreground">{t('fb.correctAnswer')}</Text>
                  <MathText text={r.answer} size={18} weight="bold" />
                </View>
              )}
              {solution && <MathText text={r.solution} size={16} testID="solution" />}
            </ScrollView>
          )}
          <View className="flex-row gap-3">
            {!!r.solution && !solution && <Button variant="outline" size="lg" onPress={() => setSolution(true)} accessibilityLabel={t('prac.solution')} className="px-4" testID="show-solution"><ButtonIcon as={Lightbulb} /></Button>}
            <Button size="lg" variant={look.button} className="flex-1" onPress={onNext} isDisabled={busy} testID="next">
              {busy ? <ButtonSpinner color="white" /> : <ButtonText>{last ? t('prac.finish') : t('fb.continue')}</ButtonText>}
            </Button>
          </View>
        </View>
      </Animated.View>
    </View>
  )
}
