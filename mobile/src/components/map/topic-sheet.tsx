/** A teacher's topic: its exercises, video lessons and timed test, each opened on its own. */
import { useState } from 'react'
import { ActivityIndicator, Pressable, View } from 'react-native'
import { ChevronRight, CirclePlay, PencilLine, Timer, type LucideIcon } from 'lucide-react-native'
import type { PathLevel } from '@site/shared/utils/path'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Sheet } from '@/components/sheet'
import { api, ApiError } from '@/lib/api'
import { useI18n } from '@/lib/i18n'
import { openWeb } from '@/lib/open-web'

type Part = 'ex' | 'vid' | 'test'

export function TopicSheet({ level, onClose }: { level: PathLevel | null, onClose: () => void }) {
  const { t } = useI18n()
  const [busy, setBusy] = useState<Part | null>(null)
  const [error, setError] = useState<string | null>(null)
  const x = level?.topic
  const close = () => { setError(null); onClose() }

  async function open(part: Part) {
    if (!level || busy) return
    if (part === 'vid') {
      close()
      return openWeb(`/app/lesson/${level.id}`)
    }
    setBusy(part)
    setError(null)
    try {
      const body = part === 'test' ? { mode: 'quiz', lessonId: level.id } : { mode: 'lesson', lessonId: level.id, ...(level.state === 'done' && !x?.openTry ? { again: true } : {}) }
      const { id } = await api<{ id: number }>('/api/attempts', { method: 'POST', body })
      close()
      openWeb(part === 'test' ? `/app/mocks/${id}` : `/app/practice/${id}`)
    } catch (e) {
      setError(e instanceof ApiError && e.code === 'offline' ? t('common.offline') : t('err.generic'))
    } finally {
      setBusy(null)
    }
  }

  const row = (part: Part, Icon: LucideIcon, label: string, sub: string) => (
    <Pressable key={part} onPress={() => open(part)} disabled={!!busy} accessibilityRole="button" testID={`topic-${part}`} className="min-h-16 flex-row items-center gap-4 rounded-2xl border-2 border-b-4 border-border bg-card px-4 py-2.5 active:mt-0.5 active:border-b-2">
      <Icon size={26} color="#7c3aed" />
      <View className="flex-1">
        <Text className="font-body-bold text-base text-foreground">{label}</Text>
        <Text className="text-sm text-muted-foreground">{sub}</Text>
      </View>
      {busy === part ? <ActivityIndicator color="#7c3aed" /> : <ChevronRight size={20} color="#6b6880" />}
    </Pressable>
  )
  return (
    <Sheet open={!!level} onClose={close} testID="topic">
      <Heading size="xl">{level?.title}</Heading>
      {!!x?.problems && row('ex', PencilLine, t('map.exercises'), t('map.nEx', { n: x.problems }))}
      {!!x?.videos && row('vid', CirclePlay, t('map.videos'), t('map.nVid', { n: x.videos }))}
      {!!x?.testQuestions && row('test', Timer, t('map.test'), t('map.nTest', { n: x.testQuestions, m: x.testMinutes }))}
      {x && !x.problems && !x.videos && !x.testQuestions && <Text className="text-muted-foreground">{t('map.emptyTopic')}</Text>}
      {error && <Text className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</Text>}
    </Sheet>
  )
}
