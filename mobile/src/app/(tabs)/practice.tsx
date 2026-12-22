/** Practice: what is due for review, the words met so far, and the exam tests on exam courses. */
import { useCallback, useRef, useState } from 'react'
import { Pressable, View } from 'react-native'
import { router, useFocusEffect } from 'expo-router'
import { ClipboardCheck, Volume2 } from 'lucide-react-native'
import type { PathView } from '@site/shared/utils/path'
import type { Say } from '@site/shared/utils/rounds'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Badge, BadgeText } from '@/components/ui/badge'
import { Button, ButtonText } from '@/components/ui/button'
import { Mascot } from '@/components/mascot'
import { Screen } from '@/components/screen'
import { Empty, Failed, Loading } from '@/components/state'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useI18n } from '@/lib/i18n'
import { openWeb } from '@/lib/open-web'
import { speak } from '@/lib/speech'
import { useApi } from '@/lib/use-api'

interface Word { key: string, label: string, emoji: string, sub?: string, meaning: string, say: Say, strength: number }
interface Mocks {
  templates: { key: string, name: string, timeMin: number }[]
  tests: { id: number, title: string, template: string, questions: number, best: { scaled: number } | null, open: { id: number } | null }[]
}

export default function Practice() {
  const { t, locale } = useI18n()
  const { me } = useAuth()
  const path = useApi<PathView>('/api/path', { lang: locale, who: me?.id })
  const course = path.data?.course
  const language = course && course.subject !== 'exam' && course.subject !== 'maths'
  const words = useApi<{ words: Word[] }>(language ? '/api/path/words' : null, { courseId: course?.id, lang: locale, who: me?.id })
  const mocks = useApi<Mocks>(course?.subject === 'exam' ? '/api/mocks' : null, { lang: locale, who: me?.id })

  /** A paper in progress goes on; else a new one starts, and its clock with it. */
  const [starting, setStarting] = useState<number | null>(null)
  async function openTest(x: Mocks['tests'][number]) {
    if (x.open) return openWeb(`/app/mocks/${x.open.id}`)
    setStarting(x.id)
    const started = await api<{ id: number }>('/api/attempts', { method: 'POST', body: { mode: 'mock', testId: x.id } }).catch(() => null)
    setStarting(null)
    if (started) openWeb(`/app/mocks/${started.id}`)
  }

  const { reload } = path
  const { reload: reloadMocks } = mocks
  const { reload: reloadWords } = words
  const seen = useRef(false)
  useFocusEffect(useCallback(() => {
    if (seen.current) {
      reload(true)
      reloadWords(true)
      reloadMocks(true)
    }
    seen.current = true
  }, [reload, reloadWords, reloadMocks]))

  const due = path.data?.due ?? 0
  return (
    <Screen onRefresh={() => { path.reload(); words.reload(true); mocks.reload(true) }} refreshing={path.refreshing}>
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
                                    <Pressable key={w.key} onPress={() => speak(w.say)} accessibilityRole="button" accessibilityLabel={`${w.label}, ${w.meaning}. ${t('play.listen')}`} testID={`word-${w.key}`} className={`min-h-16 flex-row items-center gap-3 bg-card px-4 py-2 active:bg-muted ${i ? 'border-t border-border' : ''}`}>
                                      <Text style={{ fontSize: 28, lineHeight: 36 }}>{w.emoji}</Text>
                                      <View className="flex-1">
                                        <Text className="font-body-bold text-lg leading-tight text-foreground">{w.label}{w.sub ? <Text className="text-sm text-primary">  {w.sub}</Text> : null}</Text>
                                        <Text className="text-sm text-muted-foreground">{w.meaning}</Text>
                                      </View>
                                      <View className="flex-row items-end gap-0.5" accessible accessibilityLabel={`${w.strength}/4`}>
                                        {[1, 2, 3, 4].map(n => <View key={n} className={`w-1.5 rounded-full ${n <= w.strength ? 'bg-success' : 'bg-border'}`} style={{ height: 5 + n * 4 }} />)}
                                      </View>
                                      <Volume2 size={20} color="#7c3aed" />
                                    </Pressable>
                                  ))}
                                </View>
                              )}
                    </View>
                  )}

                  {course?.subject === 'exam' && (
                    <View className="gap-3">
                      <Heading size="lg">{t('practice.tests')}</Heading>
                      {!mocks.data
                        ? (mocks.error ? <Failed code={mocks.error} onRetry={mocks.reload} /> : <Loading />)
                        : !mocks.data.tests.length
                            ? <Empty text={t('tests.empty')} />
                            : mocks.data.tests.map(x => (
                                <Pressable key={x.id} onPress={() => { void openTest(x) }} disabled={starting !== null} accessibilityRole="button" testID={`test-${x.id}`} className="flex-row items-center gap-3 rounded-2xl border-2 border-b-4 border-border bg-card p-4 active:mt-0.5 active:border-b-2">
                                  <ClipboardCheck size={26} color="#7c3aed" />
                                  <View className="flex-1">
                                    <Text className="font-body-bold text-base text-foreground">{x.title}</Text>
                                    <Text className="text-sm text-muted-foreground">{mocks.data!.templates.find(p => p.key === x.template)?.name}</Text>
                                    <Text className="text-sm text-muted-foreground">{t('tests.meta', { n: x.questions, min: mocks.data!.templates.find(p => p.key === x.template)?.timeMin ?? 0 })}</Text>
                                  </View>
                                  {x.open
                                    ? <Badge variant="xp"><BadgeText>{t('mocks.inProgress')}</BadgeText></Badge>
                                    : x.best !== null && <Badge variant="success"><BadgeText>{x.best.scaled}%</BadgeText></Badge>}
                                </Pressable>
                              ))}
                    </View>
                  )}
                </>
              )}
    </Screen>
  )
}
