/** Practice: what is due for review, the words met so far, and on exam courses the exam practice. */
import { useCallback, useRef, useState } from 'react'
import { Pressable, View } from 'react-native'
import { router, useFocusEffect } from 'expo-router'
import { BookOpen, Bookmark, Shuffle, Volume2, type LucideIcon } from 'lucide-react-native'
import { isTaughtLang } from '@site/shared/utils/languages'
import type { PathView } from '@site/shared/utils/path'
import type { Say } from '@site/shared/utils/rounds'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonText } from '@/components/ui/button'
import { WordPicture } from '@/components/word-picture'
import { Mascot } from '@/components/mascot'
import { Screen } from '@/components/screen'
import { Empty, Failed, Loading } from '@/components/state'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useI18n } from '@/lib/i18n'
import { openWeb } from '@/lib/open-web'
import { speak } from '@/lib/speech'
import { useApi } from '@/lib/use-api'

interface Word { key: string, label: string, emoji?: string, image?: string, sub?: string, meaning: string, say: Say, strength: number }

export default function Practice() {
  const { t, locale } = useI18n()
  const { me } = useAuth()
  const path = useApi<PathView>('/api/path', { lang: locale, who: me?.id })
  const course = path.data?.course
  const language = isTaughtLang(course?.subject)
  const words = useApi<{ words: Word[] }>(language ? '/api/path/words' : null, { courseId: course?.id, lang: locale, who: me?.id })

  const { reload } = path
  const { reload: reloadWords } = words
  const seen = useRef(false)
  useFocusEffect(useCallback(() => {
    if (seen.current) {
      reload(true)
      reloadWords(true)
    }
    seen.current = true
  }, [reload, reloadWords]))

  const [starting, setStarting] = useState(false)
  async function daily() {
    setStarting(true)
    const started = await api<{ id: number }>('/api/attempts', { method: 'POST', body: { mode: 'daily' } }).catch(() => null)
    setStarting(false)
    if (started) openWeb(`/app/practice/${started.id}`)
  }
  const tools: { key: string, icon: LucideIcon, go: () => void }[] = [
    { key: 'daily', icon: Shuffle, go: () => { void daily() } },
    { key: 'topics', icon: BookOpen, go: () => openWeb('/app/topics') },
    { key: 'mistakes', icon: Bookmark, go: () => openWeb('/app/mistakes') }
  ]

  const due = path.data?.due ?? 0
  return (
    <Screen onRefresh={() => { path.reload(); words.reload(true) }} refreshing={path.refreshing}>
      <Heading size="2xl">{t('practice.title')}</Heading>
      {path.loading && !path.data
        ? <Loading />
        : !path.data
            ? <Failed code={path.error ?? 'failed'} onRetry={path.reload} />
            : (
                <>
                  {course?.subject !== 'exam' && (
                    <View className="flex-row items-center gap-4 rounded-3xl bg-secondary p-5">
                      <View className="flex-1 gap-1">
                        <Text className="font-heading text-xl leading-tight text-foreground">{t(due ? 'practice.dueTitle' : 'practice.clear')}</Text>
                        <Text className="text-base text-muted-foreground">{due ? t('practice.dueSub', { n: due }) : t('practice.clearSub')}</Text>
                        {due > 0 && <Button className="mt-3 self-start" onPress={() => router.push({ pathname: '/play/[id]', params: { id: 'review', course: String(course!.id) } })} testID="review"><ButtonText>{t('practice.go')}</ButtonText></Button>}
                      </View>
                      <Mascot name={due ? 'think' : 'cheer'} size={96} />
                    </View>
                  )}

                  {language && (
                    <View className="gap-3">
                      <Heading size="lg">{t('practice.words')}</Heading>
                      {!words.data
                        ? (words.error ? <Failed code={words.error} onRetry={words.reload} /> : <Loading />)
                        : !words.data.words.length
                            ? <Empty text={t('practice.noWords')} />
                            : (
                                <View className="overflow-hidden rounded-2xl border-2 border-border">
                                  {words.data.words.map((w, i) => (
                                    <Pressable key={w.key} disabled={!w.say.url} onPress={() => speak(w.say)} accessibilityRole={w.say.url ? 'button' : 'text'} accessibilityLabel={`${w.label}, ${w.meaning}${w.say.url ? `. ${t('play.listen')}` : ''}`} testID={`word-${w.key}`} className={`min-h-16 flex-row items-center gap-3 bg-card px-4 py-2 active:bg-muted ${i ? 'border-t border-border' : ''}`}>
                                      <WordPicture image={w.image} emoji={w.emoji} size={40} radius={8} />
                                      <View className="flex-1">
                                        <Text className="font-body-bold text-lg leading-tight text-foreground">{w.label}{w.sub ? <Text className="text-sm text-primary">  {w.sub}</Text> : null}</Text>
                                        <Text className="text-sm text-muted-foreground">{w.meaning}</Text>
                                      </View>
                                      <View className="flex-row items-end gap-0.5" accessible accessibilityLabel={`${w.strength}/4`}>
                                        {[1, 2, 3, 4].map(n => <View key={n} className={`w-1.5 rounded-full ${n <= w.strength ? 'bg-success' : 'bg-border'}`} style={{ height: 5 + n * 4 }} />)}
                                      </View>
                                      {w.say.url && <Volume2 size={20} color="#7c3aed" />}
                                    </Pressable>
                                  ))}
                                </View>
                              )}
                    </View>
                  )}

                  {course?.subject === 'exam' && (
                    <View className="gap-3">
                      {tools.map(x => (
                        <Pressable key={x.key} onPress={x.go} disabled={starting} accessibilityRole="button" testID={`exam-${x.key}`} className="min-h-16 flex-row items-center gap-4 rounded-2xl border-2 border-b-4 border-border bg-card px-4 py-2.5 active:mt-0.5 active:border-b-2">
                          <x.icon size={26} color="#7c3aed" />
                          <View className="flex-1">
                            <Text className="font-body-bold text-base text-foreground">{t(`practice.exam.${x.key}`)}</Text>
                            <Text className="text-sm text-muted-foreground">{t(`practice.exam.${x.key}Sub`)}</Text>
                          </View>
                        </Pressable>
                      ))}
                    </View>
                  )}
                </>
              )}
    </Screen>
  )
}
