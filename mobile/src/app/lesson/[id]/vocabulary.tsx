/** The words of a lesson: a small dictionary to read and hear, the same words as cards to turn over, and practice with them. */
import { useEffect, useState } from 'react'
import { FlatList, Pressable, ScrollView, View } from 'react-native'
import Animated, { FadeIn } from 'react-native-reanimated'
import { router, useLocalSearchParams } from 'expo-router'
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, Volume2 } from 'lucide-react-native'
import type { WordCard } from '@site/shared/utils/lessons'
import type { Say } from '@site/shared/utils/rounds'
import { Text } from '@/components/ui/text'
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button'
import { Empty, Failed, Loading } from '@/components/state'
import { Foot, TopBar } from '@/components/top-bar'
import { WordPicture } from '@/components/word-picture'
import { api } from '@/lib/api'
import { tick } from '@/lib/haptics'
import { useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'
import { goBack } from '@/lib/nav'
import { progressed } from '@/lib/progress'
import { hush, speak } from '@/lib/speech'
import { useApi } from '@/lib/use-api'

export default function Vocabulary() {
  const { t, locale } = useI18n()
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: got, error, reload } = useApi<{ lesson: { id: number, title: string }, words: WordCard[] }>(`/api/lessons/${id}/words`, { lang: locale })
  const data = got?.lesson.id === Number(id) ? got : null
  const [cards, setCards] = useState(false)
  const words = data?.words ?? []
  const some = words.length > 0

  // Opening the words is what marks them looked through.
  useEffect(() => {
    if (some) api(`/api/lessons/${id}/progress`, { method: 'POST', body: { words: true } }).then(progressed).catch(() => {})
  }, [id, some])
  useEffect(() => hush, [])

  return (
    <View className="flex-1 bg-background">
      <TopBar title={t('hub.vocabulary')} onBack={() => goBack({ pathname: '/lesson/[id]', params: { id } })} right={some ? <Text className="pr-3 font-body-semibold text-sm text-muted-foreground">{t('hub.nWords', { n: words.length })}</Text> : undefined} />
      {!data
        ? (error ? <Failed code={error} onRetry={reload} /> : <Loading />)
        : !some
            ? <Empty text={t('hub.empty')} />
            : (
                <>
                  <View className="w-full max-w-xl self-center px-5 pb-1 pt-4">
                    <View className="flex-row gap-1 rounded-xl bg-muted p-1" accessibilityRole="tablist">
                      {[false, true].map(v => (
                        <Pressable key={String(v)} onPress={() => { tick(); setCards(v) }} accessibilityRole="tab" accessibilityState={{ selected: cards === v }} testID={`view-${v ? 'cards' : 'list'}`} className={`min-h-11 flex-1 items-center justify-center rounded-lg ${cards === v ? 'bg-card' : ''}`}>
                          <Text className={`font-body-bold text-base ${cards === v ? 'text-secondary-foreground' : 'text-muted-foreground'}`}>{t(v ? 'hub.cards' : 'hub.list')}</Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                  {cards
                    ? <Cards words={words} />
                    : <FlatList data={words} keyExtractor={w => w.key} renderItem={({ item, index }) => <WordRow word={item} first={!index} />} contentContainerClassName="w-full max-w-xl self-center px-5 pb-6" testID="words" />}
                  {words.length > 1 && (
                    <Foot>
                      <Button size="lg" onPress={() => router.push({ pathname: '/play/[id]', params: { id: 'words', of: id } })} testID="play-words"><ButtonText numberOfLines={1} className="shrink">{t('hub.play')}</ButtonText></Button>
                    </Foot>
                  )}
                </>
              )}
    </View>
  )
}

function Hear({ say, label }: { say: Say, label: string }) {
  const { t } = useI18n()
  const ink = useInk()
  if (!say.url) return null
  return (
    <Pressable onPress={() => speak(say)} accessibilityRole="button" accessibilityLabel={`${t('play.listen')}: ${label}`} className="h-11 w-11 items-center justify-center self-start rounded-full bg-secondary active:opacity-60">
      <Volume2 size={20} color={ink.primary} />
    </Pressable>
  )
}

/** A word on two lines: how it is written and what it means. A tap opens how it is used. */
function WordRow({ word: w, first }: { word: WordCard, first: boolean }) {
  const { t } = useI18n()
  const ink = useInk()
  const [open, setOpen] = useState(false)
  const more = !!(w.example || w.related || w.part || w.hint)
  return (
    <View className={`flex-row items-start gap-3 py-2 ${first ? '' : 'border-t border-border'}`} testID={`word-${w.key}`}>
      <Pressable onPress={() => { tick(); setOpen(!open) }} disabled={!more} accessibilityRole={more ? 'button' : 'text'} accessibilityState={more ? { expanded: open } : undefined} className="min-w-0 flex-1 flex-row items-start gap-3 active:opacity-70">
        {!!(w.image || w.emoji) && <View className="h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-muted"><WordPicture image={w.image ?? undefined} emoji={w.emoji} size={w.image ? 48 : 34} /></View>}
        <View className="min-h-12 min-w-0 flex-1 justify-center">
          <Text numberOfLines={open ? undefined : 1} className="font-heading text-base leading-tight text-foreground">
            {w.text}
            {!!w.sub && <Text className="font-body text-sm text-muted-foreground">  {w.sub}</Text>}
          </Text>
          <Text numberOfLines={open ? undefined : 1} className="text-base leading-snug text-secondary-foreground">{w.meaning}</Text>
          {open && (
            <View className="gap-0.5 pb-1 pt-1.5" testID="word-more">
              {!!w.part && <Text className="text-sm text-muted-foreground">{t(`hub.part.${w.part}`)}</Text>}
              {!!w.example && <Text className="text-base text-foreground">{w.example}</Text>}
              {!!w.exampleMeaning && <Text className="text-sm text-muted-foreground">{w.exampleMeaning}</Text>}
              {!!w.related && <Text className="text-sm text-foreground"><Text className="font-body-semibold text-sm text-foreground">{t('hub.related')}: </Text>{w.related}</Text>}
              {!!w.hint && <Text className="mt-1 text-base text-foreground"><Text className="font-body-semibold text-base text-secondary-foreground">{t('hub.hint')}: </Text>{w.hint}</Text>}
            </View>
          )}
        </View>
        {more && <View className="h-12 justify-center">{open ? <ChevronUp size={18} color={ink.muted} /> : <ChevronDown size={18} color={ink.muted} />}</View>}
      </Pressable>
      <Hear say={w.say} label={w.text} />
    </View>
  )
}

function Cards({ words }: { words: WordCard[] }) {
  const { t } = useI18n()
  const [at, setAt] = useState(0)
  const [turned, setTurned] = useState(false)
  const w = words[at]!
  function go(d: -1 | 1) {
    const next = (at + d + words.length) % words.length
    tick()
    setAt(next)
    setTurned(false)
    speak(words[next]!.say)
  }
  return (
    <ScrollView contentContainerClassName="w-full max-w-xl flex-grow gap-4 self-center px-5 pb-6 pt-3">
      <Pressable onPress={() => { tick(); setTurned(!turned) }} accessibilityRole="button" accessibilityHint={t(turned ? 'hub.flipBack' : 'hub.flip')} testID="card" className="min-h-[340px] flex-1 rounded-2xl border-2 border-b-8 border-border bg-card p-6 active:opacity-90">
        <Animated.View key={`${at}-${turned}`} entering={FadeIn.duration(160)} className="flex-1 items-center justify-center gap-4">
          {turned
            ? (
                <>
                  <Text className="text-center font-heading text-3xl text-secondary-foreground">{w.meaning}</Text>
                  {!!w.example && <Text className="text-center text-lg text-foreground">{w.example}</Text>}
                  {!!w.exampleMeaning && <Text className="text-center text-base text-muted-foreground">{w.exampleMeaning}</Text>}
                  {!!w.hint && <View className="rounded-xl bg-secondary px-4 py-3"><Text className="text-center text-base text-foreground"><Text className="font-body-semibold text-base text-secondary-foreground">{t('hub.hint')}: </Text>{w.hint}</Text></View>}
                </>
              )
            : (
                <>
                  {!!(w.image || w.emoji) && <WordPicture image={w.image ?? undefined} emoji={w.emoji} size={w.image ? 180 : 130} radius={16} />}
                  <Text className="text-center font-heading text-3xl text-foreground">{w.text}</Text>
                  {!!w.sub && <Text className="text-lg text-muted-foreground">{w.sub}</Text>}
                </>
              )}
        </Animated.View>
        <Text className="text-center text-sm text-muted-foreground">{t(turned ? 'hub.flipBack' : 'hub.flip')}</Text>
      </Pressable>
      <View className="flex-row items-center justify-between">
        <Button variant="outline" onPress={() => go(-1)} accessibilityLabel={t('player.prev')} testID="card-prev"><ButtonIcon as={ArrowLeft} /></Button>
        <View className="flex-row items-center gap-3">
          <Hear say={w.say} label={w.text} />
          <Text className="font-body-bold text-base text-muted-foreground">{t('hub.cardOf', { n: at + 1, total: words.length })}</Text>
        </View>
        <Button variant="outline" onPress={() => go(1)} accessibilityLabel={t('player.next')} testID="card-next"><ButtonIcon as={ArrowRight} /></Button>
      </View>
    </ScrollView>
  )
}
