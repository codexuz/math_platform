/** What a review or a test holds, each part opened on its own. A lesson has a screen instead. */
import { useState } from 'react'
import { ActivityIndicator, Pressable, View } from 'react-native'
import { router } from 'expo-router'
import { Blocks, ChevronRight, PencilLine, Timer, type LucideIcon } from 'lucide-react-native'
import type { PathLesson } from '@site/shared/utils/path'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Sheet } from '@/components/sheet'
import { problem, startAttempt } from '@/lib/attempts'
import { useI18n } from '@/lib/i18n'

type Part = 'games' | 'problems' | 'test'

export function StepSheet({ step, onClose }: { step: PathLesson | null, onClose: () => void }) {
  const { t } = useI18n()
  const [busy, setBusy] = useState<Part | null>(null)
  const [error, setError] = useState<string | null>(null)
  const x = step?.parts
  const close = () => { setError(null); onClose() }

  async function open(part: Part) {
    if (!step || busy) return
    if (part === 'games') {
      close()
      return router.push({ pathname: '/play/[id]', params: { id: String(step.id) } })
    }
    setBusy(part)
    setError(null)
    try {
      await startAttempt(part === 'test' ? { mode: 'test', lessonId: step.id } : { mode: 'lesson', lessonId: step.id, ...(step.state === 'done' && !x?.openTry ? { again: true } : {}) })
      close()
    } catch (e) {
      setError(problem(e, t))
    } finally {
      setBusy(null)
    }
  }

  const row = (part: Part, Icon: LucideIcon, label: string, sub: string) => (
    <Pressable key={part} onPress={() => open(part)} disabled={!!busy} accessibilityRole="button" testID={`part-${part}`} className="min-h-14 flex-row items-center gap-3 rounded-2xl border-2 border-b-4 border-border bg-card px-3.5 py-2 active:mt-0.5 active:border-b-2">
      <Icon size={22} color="#7c3aed" />
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="font-body-bold text-base leading-tight text-foreground">{label}</Text>
        <Text numberOfLines={1} className="text-sm leading-tight text-muted-foreground">{sub}</Text>
      </View>
      {busy === part ? <ActivityIndicator color="#7c3aed" /> : <ChevronRight size={20} color="#6b6880" />}
    </Pressable>
  )
  return (
    <Sheet open={!!step} onClose={close} testID="step">
      <Heading size="xl">{step?.title}</Heading>
      {x?.games && row('games', Blocks, t('map.games'), t('map.gamesSub'))}
      {!!x?.problems && row('problems', PencilLine, t('map.exercises'), t('map.nEx', { n: x.problems }))}
      {!!x?.test?.questions && row('test', Timer, t('map.test'), t('map.nTest', { n: x.test.questions, m: x.test.minutes }))}
      {x && !x.problems && !x.games && !x.test?.questions && <Text className="text-muted-foreground">{t('map.emptyTopic')}</Text>}
      {error && <Text className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</Text>}
    </Sheet>
  )
}
