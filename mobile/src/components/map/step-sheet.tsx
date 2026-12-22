/** What a step holds, each part opened on its own: a lesson's lecture, games and problems, or a test. */
import { useState } from 'react'
import { ActivityIndicator, Pressable, View } from 'react-native'
import { router } from 'expo-router'
import { Blocks, ChevronRight, CirclePlay, PencilLine, Timer, type LucideIcon } from 'lucide-react-native'
import type { PathLesson } from '@site/shared/utils/path'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Sheet } from '@/components/sheet'
import { api, ApiError } from '@/lib/api'
import { useI18n } from '@/lib/i18n'
import { openWeb } from '@/lib/open-web'

type Part = 'lecture' | 'games' | 'problems' | 'test'

export function StepSheet({ step, onClose }: { step: PathLesson | null, onClose: () => void }) {
  const { t } = useI18n()
  const [busy, setBusy] = useState<Part | null>(null)
  const [error, setError] = useState<string | null>(null)
  const x = step?.parts
  const close = () => { setError(null); onClose() }

  async function open(part: Part) {
    if (!step || busy) return
    if (part === 'lecture') {
      close()
      return openWeb(`/app/lesson/${step.id}`)
    }
    if (part === 'games') {
      close()
      return router.push({ pathname: '/play/[id]', params: { id: String(step.id) } })
    }
    setBusy(part)
    setError(null)
    try {
      const body = part === 'test' ? { mode: 'test', lessonId: step.id } : { mode: 'lesson', lessonId: step.id, ...(step.state === 'done' && !x?.openTry ? { again: true } : {}) }
      const { id } = await api<{ id: number }>('/api/attempts', { method: 'POST', body })
      close()
      openWeb(part === 'test' ? `/app/test/${id}` : `/app/practice/${id}`)
    } catch (e) {
      setError(e instanceof ApiError && e.code === 'offline' ? t('common.offline') : t('err.generic'))
    } finally {
      setBusy(null)
    }
  }

  const row = (part: Part, Icon: LucideIcon, label: string, sub: string) => (
    <Pressable key={part} onPress={() => open(part)} disabled={!!busy} accessibilityRole="button" testID={`part-${part}`} className="min-h-16 flex-row items-center gap-4 rounded-2xl border-2 border-b-4 border-border bg-card px-4 py-2.5 active:mt-0.5 active:border-b-2">
      <Icon size={26} color="#7c3aed" />
      <View className="flex-1">
        <Text className="font-body-bold text-base text-foreground">{label}</Text>
        <Text className="text-sm text-muted-foreground">{sub}</Text>
      </View>
      {busy === part ? <ActivityIndicator color="#7c3aed" /> : <ChevronRight size={20} color="#6b6880" />}
    </Pressable>
  )
  return (
    <Sheet open={!!step} onClose={close} testID="step">
      <Heading size="xl">{step?.title}</Heading>
      {x && !!(x.videos || x.notes) && row('lecture', CirclePlay, t('map.lecture'), x.videos ? t('map.nVid', { n: x.videos }) : t('map.notes'))}
      {x?.games && row('games', Blocks, t('map.games'), t('map.gamesSub'))}
      {!!x?.problems && row('problems', PencilLine, t('map.exercises'), t('map.nEx', { n: x.problems }))}
      {!!x?.test?.questions && row('test', Timer, t('map.test'), t('map.nTest', { n: x.test.questions, m: x.test.minutes }))}
      {x && !x.problems && !x.videos && !x.notes && !x.games && !x.test?.questions && <Text className="text-muted-foreground">{t('map.emptyTopic')}</Text>}
      {error && <Text className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</Text>}
    </Sheet>
  )
}
