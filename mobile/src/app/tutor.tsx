/**
 * Böta the AI tutor: a chat about the lecture or the question it was opened from. Replies appear as
 * they are written, a photo of a problem can be sent, and a moment of the lecture's video (3:15) is
 * a button that goes back and plays it.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { ActivityIndicator, FlatList, Platform, Pressable, TextInput, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { router, useLocalSearchParams } from 'expo-router'
import { Image } from 'expo-image'
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'
import * as ImagePicker from 'expo-image-picker'
import { Camera, ImageIcon, Play, Plus, RotateCcw, SendHorizontal, X } from 'lucide-react-native'
import { TUTOR_IMAGE_MAX, TUTOR_TEXT_MAX, tutorPieces, tutorQuery, type TutorMessage, type TutorPlace, type TutorStatus } from '@site/shared/utils/tutor'
import { KeyboardView } from '@/components/keyboard-view'
import { MathText } from '@/components/math-text'
import { Mascot } from '@/components/mascot'
import { Notice } from '@/components/state'
import { TopBar } from '@/components/top-bar'
import { Menu, MenuItem, MenuItemLabel } from '@/components/ui/menu'
import { Text } from '@/components/ui/text'
import { api, ApiError } from '@/lib/api'
import { useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'
import { useBottomSpace } from '@/lib/keyboard'
import { goBack } from '@/lib/nav'
import { ask, clearThread, playMoment } from '@/lib/tutor'

type Message = TutorMessage & { photo?: string, pending?: boolean, failed?: boolean }
const REASONS = ['ai_off', 'daily_limit', 'rate_limited', 'exam_running', 'premium', 'bad_image', 'empty']

export default function Tutor() {
  const { t, locale } = useI18n()
  const ink = useInk()
  const space = useBottomSpace(10)
  const p = useLocalSearchParams<{ ctx?: string, lessonId?: string, attemptId?: string, questionId?: string, moments?: string, answered?: string }>()
  const place = useMemo<TutorPlace>(() => (p.ctx === 'lesson' ? { ctx: 'lesson', lessonId: Number(p.lessonId) } : p.ctx === 'question' ? { ctx: 'question', attemptId: Number(p.attemptId), questionId: Number(p.questionId) } : { ctx: 'general' }), [p.ctx, p.lessonId, p.attemptId, p.questionId])
  const moments = p.moments === '1'
  const [messages, setMessages] = useState<Message[]>([])
  const [status, setStatus] = useState<TutorStatus | null>(null)
  const [text, setText] = useState('')
  const [photo, setPhoto] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const list = useRef<FlatList<Message>>(null)
  /** Messages not from the server yet have numbers below zero. */
  const made = useRef(0)
  const stop = useRef<AbortController | null>(null)
  const why = (e: unknown) => (e instanceof ApiError && e.code === 'offline' ? t('common.offline') : t(`tutor.err.${e instanceof ApiError && REASONS.includes(e.code) ? e.code : 'other'}`))

  const [failed, setFailed] = useState<unknown>(null)
  useEffect(() => {
    let live = true
    api<TutorStatus & { messages: TutorMessage[] }>('/api/tutor/thread', { query: tutorQuery(place) })
      .then((r) => { if (live) { setMessages(r.messages); setStatus(r) } })
      .catch((e) => { if (live) setFailed(e) })
    return () => { live = false; stop.current?.abort() }
  }, [place])

  async function send(preset?: string) {
    const body = (preset ?? text).trim()
    const image = photo
    if ((!body && !image) || sending) return
    setError(null)
    setSending(true)
    const at = new Date().toISOString()
    const id = (made.current -= 2)
    setMessages(m => [...m, { id, role: 'user', content: body, image: !!image, photo: image ?? undefined, at }, { id: id - 1, role: 'assistant', content: '', image: false, at, pending: true }])
    setText('')
    setPhoto(null)
    const change = (f: (m: Message) => Message) => setMessages(all => all.map(m => (m.id === id - 1 ? f(m) : m)))
    stop.current = new AbortController()
    try {
      await ask({ place, text: body, image, lang: locale }, (o) => {
        if (o.t) change(m => ({ ...m, content: m.content + o.t }))
        if (o.error) change(m => ({ ...m, failed: true }))
        if (o.left !== undefined) setStatus(s => s && { ...s, left: o.left! })
      }, stop.current.signal)
      change(m => ({ ...m, pending: false }))
    } catch (e) {
      // Give the words back, so nothing typed is lost.
      setMessages(m => m.filter(x => x.id !== id && x.id !== id - 1))
      setText(now => now || body)
      setPhoto(now => now ?? image)
      setError(why(e))
    } finally {
      setSending(false)
    }
  }

  async function clear() {
    try {
      await clearThread(tutorQuery(place))
      setMessages([])
      setError(null)
    } catch (e) {
      setError(why(e))
    }
  }

  /** A photo made small enough to send: at most 1280 px on its longer side. */
  async function add(from: 'camera' | 'gallery') {
    setError(null)
    try {
      if (from === 'camera' && !(await ImagePicker.requestCameraPermissionsAsync()).granted) return setError(t('tutor.noCamera'))
      const got = await (from === 'camera' ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync)({ mediaTypes: ['images'], quality: 1 })
      const shot = got.assets?.[0]
      if (!shot) return
      const task = ImageManipulator.manipulate(shot.uri)
      if (Math.max(shot.width, shot.height) > 1280) task.resize(shot.width >= shot.height ? { width: 1280 } : { height: 1280 })
      const small = await (await task.renderAsync()).saveAsync({ base64: true, compress: 0.8, format: SaveFormat.JPEG })
      const url = `data:image/jpeg;base64,${small.base64}`
      if (!small.base64 || url.length > TUTOR_IMAGE_MAX) return setError(t('tutor.err.bad_image'))
      setPhoto(url)
    } catch {
      setError(t('tutor.err.bad_image'))
    }
  }

  const out = !!status && status.left <= 0
  const hello = t(place.ctx === 'lesson' ? (moments ? 'tutor.helloLesson' : 'tutor.helloNotes') : place.ctx === 'question' ? 'tutor.helloQuestion' : 'tutor.hello')
  const ideas = place.ctx === 'lesson'
    ? ['lessonWhat', ...(moments ? ['lessonProblem'] : []), 'lessonSimilar']
    : place.ctx === 'question' ? (p.answered === '1' ? ['whyWrong', 'steps', 'similar'] : ['start', 'hint', 'kind']) : ['fractions', 'logic']
  const down = () => list.current?.scrollToEnd({ animated: false })
  const shown = error ?? (failed ? why(failed) : null)
  const ready = !!text.trim() || !!photo
  return (
    <View className="flex-1 bg-background">
      <TopBar
        title={t('tutor.name')}
        onBack={() => goBack('/')}
        right={messages.length
          ? <Pressable onPress={clear} disabled={sending} accessibilityRole="button" accessibilityLabel={t('tutor.clear')} hitSlop={6} testID="tutor-clear" className={`h-10 w-10 items-center justify-center rounded-full active:bg-muted ${sending ? 'opacity-40' : ''}`}><RotateCcw size={20} color={ink.muted} /></Pressable>
          : undefined}
      />
      <KeyboardView>
        <FlatList
          ref={list}
          data={messages}
          keyExtractor={m => String(m.id)}
          renderItem={({ item }) => <Bubble message={item} moments={moments} />}
          ListHeaderComponent={(
            <View className="mb-3 flex-row items-end gap-2">
              <Mascot name="think" size={44} />
              <View className="min-w-0 flex-1 rounded-2xl rounded-bl-md bg-muted px-3.5 py-2.5"><Text className="text-base leading-snug text-foreground">{hello}</Text></View>
            </View>
          )}
          ListEmptyComponent={status
            ? (
                <View className="flex-row flex-wrap gap-2" testID="tutor-ideas">
                  {ideas.map(k => (
                    <Pressable key={k} onPress={() => send(t(`tutor.ask.${k}`))} disabled={out} accessibilityRole="button" className="h-11 max-w-full justify-center rounded-xl border-2 border-border bg-card px-3.5 active:bg-muted">
                      <Text numberOfLines={1} className="font-body-semibold text-sm text-secondary-foreground">{t(`tutor.ask.${k}`)}</Text>
                    </Pressable>
                  ))}
                </View>
              )
            : failed ? undefined : <ActivityIndicator color="#7c3aed" />}
          contentContainerClassName="w-full max-w-xl grow self-center px-4 pb-4 pt-4"
          onContentSizeChange={() => { if (messages.length) down() }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          testID="tutor-messages"
        />
        <Animated.View className="border-t-2 border-border bg-background" style={space}>
          <View className="w-full max-w-xl gap-1.5 self-center px-4 pt-2">
            <Notice text={shown} testID="tutor-error" />
            {!!photo && (
              <View className="self-start">
                <Image source={{ uri: photo }} style={{ width: 64, height: 64, borderRadius: 12 }} contentFit="cover" accessibilityLabel={t('tutor.photo')} />
                <Pressable onPress={() => setPhoto(null)} accessibilityRole="button" accessibilityLabel={t('tutor.removePhoto')} hitSlop={10} className="absolute -right-2 -top-2 h-7 w-7 items-center justify-center rounded-full bg-foreground"><X size={16} color={ink.background} strokeWidth={3} /></Pressable>
              </View>
            )}
            <View className="flex-row items-end rounded-3xl bg-input p-1">
              <Menu
                placement="top left"
                offset={8}
                className="rounded-2xl p-1.5 shadow-lg"
                trigger={props => (
                  <Pressable {...props} disabled={out || sending} accessibilityRole="button" accessibilityLabel={t('tutor.addPhoto')} testID="tutor-photo" className={`h-11 w-11 items-center justify-center rounded-full active:bg-border ${out || sending ? 'opacity-40' : ''}`}><Plus size={24} color={ink.text} /></Pressable>
                )}
              >
                {([['gallery', ImageIcon], ['camera', Camera]] as const).map(([k, Icon]) => (
                  <MenuItem key={k} textValue={t(`tutor.${k}`)} onPress={() => add(k)} className="min-h-12 gap-3 rounded-xl px-3" testID={`photo-${k}`}>
                    <Icon size={20} color={ink.primary} />
                    <MenuItemLabel className="flex-1 font-body-semibold text-base">{t(`tutor.${k}`)}</MenuItemLabel>
                  </MenuItem>
                ))}
              </Menu>
              <TextInput
                value={text}
                onChangeText={setText}
                editable={!out}
                multiline
                // On a phone the field grows with its text; a browser needs to be told to start with one line.
                {...(Platform.OS === 'web' ? { rows: 1 } : {})}
                maxLength={TUTOR_TEXT_MAX}
                placeholder={t(out ? 'tutor.err.daily_limit' : 'tutor.write')}
                placeholderTextColor={ink.muted}
                accessibilityLabel={t('tutor.placeholder')}
                testID="tutor-input"
                style={{ maxHeight: 120, minHeight: 44 }}
                className="min-w-0 flex-1 px-1.5 py-2.5 font-body text-base text-foreground web:outline-none"
              />
              <Pressable onPress={() => send()} disabled={!ready || sending || out} accessibilityRole="button" accessibilityLabel={t('tutor.send')} testID="tutor-send" className={`h-11 w-11 items-center justify-center rounded-full ${ready && !sending && !out ? 'bg-primary active:opacity-80' : ''}`}>
                {sending ? <ActivityIndicator color={ink.primary} /> : <SendHorizontal size={20} color={ready && !out ? 'white' : ink.muted} />}
              </Pressable>
            </View>
            <Text className="text-center text-xs text-muted-foreground">{t('tutor.mayErr')}{status && status.left <= 5 && !out ? ` ${t('tutor.left', { n: status.left })}.` : ''}</Text>
          </View>
        </Animated.View>
      </KeyboardView>
    </View>
  )
}

function Bubble({ message: m, moments }: { message: Message, moments: boolean }) {
  const { t } = useI18n()
  const ink = useInk()
  if (m.role === 'user') {
    return (
      <View className="mb-4 max-w-[85%] items-end gap-1.5 self-end">
        {!!m.photo && <Image source={{ uri: m.photo }} style={{ width: 180, height: 180, borderRadius: 18 }} contentFit="cover" accessibilityLabel={t('tutor.photo')} />}
        {m.image && !m.photo && <View className="flex-row items-center gap-1.5 rounded-xl bg-secondary px-3 py-2"><ImageIcon size={16} color={ink.primary} /><Text className="font-body-semibold text-sm text-secondary-foreground">{t('tutor.photo')}</Text></View>}
        {!!m.content && <View className="rounded-2xl rounded-br-md bg-primary px-4 py-2.5"><Text className="text-base leading-6 text-white">{m.content}</Text></View>}
      </View>
    )
  }
  const pieces = moments ? tutorPieces(m.content) : [{ text: m.content }]
  const times = pieces.flatMap(x => ('at' in x ? [x] : [])).filter((x, i, all) => all.findIndex(y => y.at === x.at) === i)
  return (
    <View className="mb-4 gap-2 rounded-2xl rounded-bl-md bg-muted px-4 py-3" testID="tutor-reply">
      {m.content ? <MathText text={pieces.map(x => ('at' in x ? x.label : x.text)).join('')} size={16} /> : m.pending && <Text className="text-base text-muted-foreground">{t('tutor.typing')}…</Text>}
      {!m.pending && times.length > 0 && (
        <View className="flex-row flex-wrap gap-2">
          {times.map(x => (
            <Pressable key={x.at} onPress={() => { playMoment(x.at); router.back() }} accessibilityRole="button" accessibilityLabel={t('tutor.playAt', { at: x.label })} testID="tutor-moment" className="h-11 flex-row items-center gap-1.5 rounded-xl bg-card px-3.5 active:opacity-70">
              <Play size={14} color={ink.primary} fill={ink.primary} />
              <Text className="font-body-bold text-base text-secondary-foreground">{x.label}</Text>
            </Pressable>
          ))}
        </View>
      )}
      {m.failed && <Text className="text-sm text-destructive">{t('tutor.err.cut')}</Text>}
    </View>
  )
}
