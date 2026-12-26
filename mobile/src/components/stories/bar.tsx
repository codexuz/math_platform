/** The row of story circles on the first screen: a bright ring for something new, grey once every slide was seen. */
import { useCallback, useMemo, useState } from 'react'
import { Pressable, ScrollView, View } from 'react-native'
import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import { seenLast, type StoryView } from '@site/shared/utils/stories'
import { Text } from '@/components/ui/text'
import { StoryViewer } from '@/components/stories/viewer'
import { api, asset } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useI18n } from '@/lib/i18n'
import { useApi } from '@/lib/use-api'

export const STORIES_HEIGHT = 106
const RING = ['#7c3aed', '#ec4899', '#f97316'] as const

/** The published stories, those watched to the end last, and what was seen on this visit or before. */
export function useStories() {
  const { locale } = useI18n()
  const { me } = useAuth()
  const { data, loading } = useApi<{ stories: StoryView[], seen: number[] }>('/api/stories', { lang: locale, who: me?.id })
  const [open, setOpen] = useState<number | null>(null)
  const [now, setNow] = useState<number[]>([])
  const seen = useMemo(() => new Set([...(data?.seen ?? []), ...now]), [data, now])
  const onSeen = useCallback((id: number) => {
    setNow(n => n.includes(id) ? n : [...n, id])
    api('/api/stories/seen', { method: 'POST', body: { slideId: id } }).catch(() => {})
  }, [])
  // In the order of the visit's start: circles do not jump while watching.
  const list = useMemo(() => seenLast(data?.stories ?? [], new Set(data?.seen ?? [])), [data])
  return { list, seen, onSeen, loading, open, setOpen }
}

export function StoriesBar({ list, seen, onSeen, open, setOpen }: ReturnType<typeof useStories>) {
  return (
    <View className="border-b-2 border-border bg-background" style={{ height: STORIES_HEIGHT }} testID="stories">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ alignSelf: 'center', width: '100%', maxWidth: 576 }} contentContainerStyle={{ paddingHorizontal: 12, gap: 6, alignItems: 'center' }}>
        {list.map((s, i) => {
          const done = s.slides.every(x => seen.has(x.id))
          return (
            <Pressable key={s.id} onPress={() => setOpen(i)} accessibilityRole="button" accessibilityLabel={s.title} testID={`story-${s.id}`} className="w-[74px] items-center gap-1 active:opacity-70">
              <LinearGradient colors={done ? ['#c9c6d6', '#c9c6d6'] : RING} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 66, height: 66, borderRadius: 33, padding: 3 }}>
                <View className="flex-1 rounded-full bg-background p-0.5"><Image source={{ uri: asset(s.coverUrl) }} style={{ flex: 1, borderRadius: 30 }} contentFit="cover" accessibilityIgnoresInvertColors /></View>
              </LinearGradient>
              <Text numberOfLines={1} className={`w-full text-center font-body-semibold text-xs ${done ? 'text-muted-foreground' : 'text-foreground'}`}>{s.title}</Text>
            </Pressable>
          )
        })}
      </ScrollView>
      <StoryViewer stories={list} start={open} onSeen={onSeen} onClose={() => setOpen(null)} />
    </View>
  )
}
