/** Every course the learner can take, with how far they are in each. Choosing one opens its path. */
import { useState } from 'react'
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, View } from 'react-native'
import { ChevronRight } from 'lucide-react-native'
import type { PathCourse, PathView } from '@site/shared/utils/path'
import { Text } from '@/components/ui/text'
import { Empty, Failed, Loading } from '@/components/state'
import { TopBar } from '@/components/top-bar'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { oops, tick } from '@/lib/haptics'
import { useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'
import { goBack, goHome } from '@/lib/open-web'
import { progressed } from '@/lib/progress'
import { useApi } from '@/lib/use-api'

export default function Courses() {
  const { t, locale } = useI18n()
  const { me } = useAuth()
  const ink = useInk()
  const { data, error, loading, refreshing, reload } = useApi<PathView>('/api/path', { lang: locale, who: me?.id })
  const [busy, setBusy] = useState(0)
  const [failed, setFailed] = useState(false)
  const now = data?.course.id
  const courses = [...(data?.courses ?? [])].sort((a, b) => Number(b.id === now) - Number(a.id === now))

  async function open(c: PathCourse) {
    if (busy) return
    tick()
    setFailed(false)
    if (c.id !== now) {
      setBusy(c.id)
      try {
        await api('/api/path/course', { method: 'PUT', body: { courseId: c.id } })
        progressed()
      } catch {
        oops()
        setBusy(0)
        return setFailed(true)
      }
    }
    goHome()
  }

  return (
    <View className="flex-1 bg-background">
      <TopBar title={t('hub.courses')} onBack={() => goBack('/')} />
      <ScrollView contentContainerClassName="w-full max-w-xl gap-3.5 self-center px-5 pb-10 pt-4" refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} tintColor="#7c3aed" />}>
        <Text className="text-base text-muted-foreground">{t('hub.coursesSub')}</Text>
        {failed && <View accessibilityLiveRegion="polite" className="rounded-xl bg-destructive/10 p-3"><Text className="text-sm text-destructive">{t('err.generic')}</Text></View>}
        {loading && !data
          ? <Loading />
          : !data
              ? (error === 'Not found' ? <Empty text={t('map.empty')} /> : <Failed code={error ?? 'failed'} onRetry={reload} />)
              : courses.map((c) => {
                  const percent = Math.round((c.done / Math.max(1, c.lessons)) * 100)
                  const on = c.id === now
                  return (
                    <Pressable key={c.id} onPress={() => open(c)} accessibilityRole="button" accessibilityState={{ selected: on, busy: busy === c.id }} testID={`course-card-${c.id}`} className={`flex-row items-center gap-4 rounded-2xl border-2 border-b-4 p-4 active:mt-0.5 active:border-b-2 ${on ? 'border-primary bg-secondary' : 'border-border bg-card'}`}>
                      <View className={`h-16 w-16 items-center justify-center rounded-2xl ${on ? 'bg-card' : 'bg-secondary'}`}><Text style={{ fontSize: 34, lineHeight: 44 }}>{c.emoji}</Text></View>
                      <View className="flex-1 gap-0.5">
                        {on && <Text className="font-body-bold text-sm text-secondary-foreground">{t('hub.now')}</Text>}
                        <Text className="font-heading text-lg leading-tight text-foreground">{c.title}</Text>
                        {!!c.description && <Text numberOfLines={2} className="text-sm text-muted-foreground">{c.description}</Text>}
                        <View className="mt-1.5 flex-row items-center gap-3">
                          <View className="h-2.5 flex-1 overflow-hidden rounded-full bg-border"><View className="h-full rounded-full bg-success" style={{ width: `${percent}%` }} /></View>
                          <Text className="font-body-bold text-sm text-foreground">{percent}%</Text>
                        </View>
                        <Text className="text-sm text-muted-foreground">{c.premium ? t('map.premiumShort') : t('hub.lessonsOf', { done: c.done, total: c.lessons })}</Text>
                      </View>
                      {busy === c.id ? <ActivityIndicator color={ink.primary} /> : <ChevronRight size={22} color={ink.muted} />}
                    </Pressable>
                  )
                })}
      </ScrollView>
    </View>
  )
}
