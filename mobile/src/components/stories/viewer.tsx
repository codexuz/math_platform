/**
 * Stories over the whole screen, as on Instagram. A bar per slide fills while it plays; then the next slide
 * and the next story follow. Tap the right side for the next slide, the left for the one before; hold to
 * pause; swipe down to close. Swiping sideways turns a cube with a story on each face (lib/cube.ts): it
 * follows the finger and settles when let go. With reduced motion the story changes at once.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { AppState, Modal, Platform, Pressable, useWindowDimensions, View } from 'react-native'
import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import { ArrowRight, ArrowUpRight, Pause, Play, X } from 'lucide-react-native'
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler'
import Animated, { cancelAnimation, Easing, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming, type SharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { scheduleOnRN } from 'react-native-worklets'
import type { StorySlideView, StoryView } from '@site/shared/utils/stories'
import { Text } from '@/components/ui/text'
import { asset } from '@/lib/api'
import { eye, faceOf, shadeOf } from '@/lib/cube'
import { tick } from '@/lib/haptics'
import { useI18n } from '@/lib/i18n'
import { openLink } from '@/lib/links'

const TURN_MS = 460
const CURVE = Easing.bezier(0.22, 0.61, 0.36, 1)
/** Past this much of a quarter turn, or on a flick, the cube goes on to the next story. */
const PAST = 0.31
const FLICK = 450
/** Where the buttons stand: drawn on the faces, pressed on a layer above the swipes. */
const TOP = 12
const LINK = { side: 24, height: 52, bottom: 20 }

export function StoryViewer({ stories, start, onSeen, onClose }: { stories: StoryView[], start: number | null, onSeen: (slideId: number) => void, onClose: () => void }) {
  return (
    <Modal visible={start !== null} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <GestureHandlerRootView style={{ flex: 1 }}>
        {start !== null && <Viewer stories={stories} start={start} onSeen={onSeen} onClose={onClose} />}
      </GestureHandlerRootView>
    </Modal>
  )
}

function Viewer({ stories, start, onSeen, onClose }: { stories: StoryView[], start: number, onSeen: (slideId: number) => void, onClose: () => void }) {
  const { t } = useI18n()
  const still = useReducedMotion()
  const insets = useSafeAreaInsets()
  const screen = useWindowDimensions()
  // On a tablet the story keeps a phone's shape in the middle.
  const width = Math.round(screen.width > screen.height * 0.7 ? screen.height * 9 / 16 : screen.width)

  const [si, setSi] = useState(start)
  const [ii, setIi] = useState(0)
  const [paused, setPaused] = useState(false)
  const [held, setHeld] = useState(false)
  const [pressed, setPressed] = useState(false)
  const [loaded, setLoaded] = useState<Record<string, true>>({})
  const story = stories[si]!
  const slide = story.slides[ii]!

  /** Which story faces the front; between two numbers while the cube turns. */
  const pos = useSharedValue(start)
  const from = useSharedValue(start)
  const axis = useSharedValue<'x' | 'y' | 'no' | null>(null)
  const turning = useSharedValue(false)
  const drag = useSharedValue(0)
  const fill = useSharedValue(0)

  const landed = useCallback((to: number) => {
    setHeld(false)
    setSi((was) => {
      if (was !== to) setIi(0)
      return to
    })
  }, [])
  /** Turns the cube until story `to` is in front. */
  const settle = (to: number) => {
    'worklet'
    turning.set(true)
    const ms = Math.max(200, TURN_MS * Math.abs(to - pos.get()))
    pos.set(withTiming(to, { duration: ms, easing: CURVE, reduceMotion: ReduceMotion.Never }, (ok) => {
      if (!ok) return
      turning.set(false)
      from.set(to)
      scheduleOnRN(landed, to)
    }))
  }
  function turn(d: number) {
    const to = si + d
    if (to >= stories.length) return onClose()
    if (to < 0) return
    if (still) {
      pos.set(to)
      from.set(to)
      return landed(to)
    }
    setHeld(true)
    settle(to)
  }
  /** Begins the slide again from its start. */
  const [round, setRound] = useState(0)
  function next() {
    if (ii < story.slides.length - 1) setIi(ii + 1)
    else turn(1)
  }
  function prev() {
    if (ii > 0) setIi(ii - 1)
    else if (si > 0) turn(-1)
    else setRound(n => n + 1)
  }
  const nextRef = useRef(next)
  useEffect(() => { nextRef.current = next })

  useEffect(() => { onSeen(slide.id) }, [slide.id, onSeen])
  useEffect(() => {
    const after = [story.slides[ii + 1], stories[si + 1]?.slides[0]].flatMap(s => (s ? [asset(s.imageUrl)] : []))
    if (after.length) void Image.prefetch(after)
  }, [ii, si, story, stories])

  // The clock: it runs while the picture is there and nobody holds it.
  const spent = useRef(0)
  const long = slide.durationSec * 1000
  useEffect(() => { spent.current = 0; fill.set(0) }, [slide.id, round, fill])
  const run = !!loaded[slide.imageUrl] && !paused && !held
  useEffect(() => {
    if (!run) return
    const began = Date.now()
    const left = Math.max(0, long - spent.current)
    fill.set(withSequence(withTiming(spent.current / long, { duration: 0 }), withTiming(1, { duration: left, easing: Easing.linear, reduceMotion: ReduceMotion.Never })))
    const over = setTimeout(() => nextRef.current(), left)
    return () => {
      clearTimeout(over)
      cancelAnimation(fill)
      spent.current = Math.min(long, spent.current + Date.now() - began)
    }
  }, [run, long, slide.id, round, fill])
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { if (s !== 'active') setPaused(true) })
    return () => sub.remove()
  }, [])

  const count = stories.length
  const pan = Gesture.Pan()
    .minDistance(8)
    .onStart(() => {
      axis.set(turning.get() ? 'no' : null)
      if (!turning.get()) scheduleOnRN(setHeld, true)
    })
    .onUpdate((e) => {
      // The first word of a swipe can come before the finger has gone anywhere.
      if (axis.get() === null) {
        if (Math.abs(e.translationX) + Math.abs(e.translationY) < 4) return
        axis.set(Math.abs(e.translationX) > Math.abs(e.translationY) ? 'x' : 'y')
      }
      if (axis.get() === 'y') drag.set(Math.max(0, e.translationY))
      if (axis.get() !== 'x') return
      let a = -e.translationX / width
      // No story that way: the cube gives a little, then resists.
      const beyond = from.get() + Math.sign(a)
      if (beyond < 0 || beyond >= count) a = Math.sign(a) * Math.min(0.27, Math.abs(a) * 0.35)
      pos.set(from.get() + Math.max(-1, Math.min(1, a)))
    })
    .onEnd((e) => {
      const was = axis.get()
      if (was === 'y') {
        if (e.translationY > 90 || e.velocityY > 900) return scheduleOnRN(onClose)
        drag.set(withTiming(0, { duration: 180 }))
        return scheduleOnRN(setHeld, false)
      }
      if (was === null) return scheduleOnRN(setHeld, false)
      if (was !== 'x') return
      const a = pos.get() - from.get()
      const dir = -Math.sign(e.translationX)
      const to = from.get() + dir
      const has = to >= 0 && to < count
      const flick = Math.abs(e.velocityX) > FLICK && -Math.sign(e.velocityX) === dir
      if (has && (Math.abs(a) > PAST || flick)) return settle(to)
      // Past the last story: swiping on closes.
      if (!has && dir === 1 && -e.translationX > width * 0.22) return scheduleOnRN(onClose)
      settle(from.get())
    })
  const hold = Gesture.LongPress().minDuration(200).maxDistance(40)
    .onStart(() => { if (!turning.get()) scheduleOnRN(setHeld, true) })
    .onEnd(() => { if (!turning.get()) scheduleOnRN(setHeld, false) })
  // The latest `next` and `prev`, whatever slide the finger came down on.
  const tap = Gesture.Tap().maxDuration(200).runOnJS(true).onEnd((e, ok) => {
    if (!ok || turning.get()) return
    if (e.x < width / 3) prev()
    else next()
  })
  const touch = Gesture.Race(pan, hold, tap)

  const stage = useAnimatedStyle(() => ({ transform: [{ translateY: drag.get() }, { scale: 1 - Math.min(drag.get(), 300) / 1500 }] }))
  const back = useAnimatedStyle(() => ({ opacity: 0.96 - Math.min(drag.get(), 300) / 500 }))

  function follow() {
    if (!slide.linkUrl) return
    const { linkUrl, id } = slide
    tick()
    onClose()
    // Once the stories are gone.
    setTimeout(() => openLink(linkUrl, `/api/stories/click/${id}`), 320)
  }

  return (
    <View style={{ flex: 1, alignItems: 'center' }} accessibilityViewIsModal testID="story-viewer">
      <Animated.View style={[{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: '#000' }, back]} />
      <Animated.View style={[{ width, flex: 1 }, stage]}>
        <GestureDetector gesture={touch}>
          <View
            style={{ flex: 1 }}
            collapsable={false}
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel={`${story.title}: ${ii + 1} / ${story.slides.length}. ${slide.caption ?? ''}`}
            accessibilityActions={[{ name: 'increment', label: t('stories.next') }, { name: 'decrement', label: t('stories.prev') }]}
            onAccessibilityAction={e => (e.nativeEvent.actionName === 'increment' ? next() : prev())}
          >
            {[si - 1, si, si + 1].map((i) => {
              const s = stories[i]
              if (!s) return null
              const front = i === si
              return (
                <Side key={s.id} index={i} pos={pos} width={width}>
                  <Slide slide={s.slides[front ? ii : 0]!} bottom={insets.bottom} pressed={front && pressed} onLoaded={url => setLoaded(l => (l[url] ? l : { ...l, [url]: true }))} />
                  <Head story={s} at={front ? ii : 0} fill={front ? fill : null} top={insets.top} paused={paused} />
                </Side>
              )
            })}
          </View>
        </GestureDetector>
        <View pointerEvents="box-none" style={{ position: 'absolute', top: insets.top + TOP + 9, right: 8, flexDirection: 'row' }}>
          <Pressable onPress={() => setPaused(p => !p)} accessibilityRole="button" accessibilityLabel={t(paused ? 'stories.play' : 'stories.pause')} testID="story-pause" style={{ width: 48, height: 48 }} />
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={t('stories.close')} testID="story-close" style={{ width: 48, height: 48 }} />
        </View>
        {!!slide.linkUrl && <Pressable onPress={follow} onPressIn={() => setPressed(true)} onPressOut={() => setPressed(false)} accessibilityRole="link" accessibilityLabel={slide.linkLabel || t('stories.more')} testID="story-link" style={{ position: 'absolute', left: LINK.side, right: LINK.side, height: LINK.height, bottom: insets.bottom + LINK.bottom }} />}
      </Animated.View>
    </View>
  )
}

/** A face of the cube. */
function Side({ index, pos, width, children }: { index: number, pos: SharedValue<number>, width: number, children: React.ReactNode }) {
  const pivot = Platform.OS === 'android'
  const face = useAnimatedStyle(() => {
    const turn = index - pos.get()
    const f = faceOf(turn, width, pivot)
    return {
      opacity: Math.abs(turn) < 0.995 ? 1 : 0,
      transform: [{ perspective: eye(width) }, { translateX: f.x }, { rotateY: `${f.angle}rad` }, { scale: f.scale }],
    }
  })
  const shade = useAnimatedStyle(() => ({ opacity: shadeOf(index - pos.get()) }))
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden', backgroundColor: '#000', backfaceVisibility: 'hidden' }, face]} testID={`face-${index}`}>
      {children}
      <Animated.View style={[{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: '#000' }, shade]} />
    </Animated.View>
  )
}

/** A slide: its picture on its colour, the caption and the button at the bottom. */
function Slide({ slide, bottom, pressed, onLoaded }: { slide: StorySlideView, bottom: number, pressed: boolean, onLoaded: (url: string) => void }) {
  const { t } = useI18n()
  const More = /^https?:/i.test(slide.linkUrl ?? '') ? ArrowUpRight : ArrowRight
  return (
    <View style={{ flex: 1, backgroundColor: slide.background }}>
      {/* On a longer screen the picture's top and bottom rows, stretched, go on above and below it. */}
      {(['top', 'bottom'] as const).map(end => (
        <View key={end} style={{ position: 'absolute', left: 0, right: 0, height: '50%', [end]: 0, overflow: 'hidden' }}>
          <Image source={{ uri: asset(slide.imageUrl) }} style={{ flex: 1, transformOrigin: end, transform: [{ scaleY: 16 }] }} contentFit="fill" accessibilityIgnoresInvertColors />
        </View>
      ))}
      {/* A picture that does not come does not stop the story. */}
      <Image source={{ uri: asset(slide.imageUrl) }} style={{ flex: 1 }} contentFit="contain" transition={120} onLoad={() => onLoaded(slide.imageUrl)} onError={() => onLoaded(slide.imageUrl)} accessibilityIgnoresInvertColors />
      {(slide.caption || slide.linkUrl) && (
        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.4)', 'rgba(0,0,0,0.78)']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 96, paddingHorizontal: LINK.side, paddingBottom: bottom + LINK.bottom, gap: 18 }}>
          {!!slide.caption && <Text className="text-center font-heading text-xl text-white">{slide.caption}</Text>}
          {!!slide.linkUrl && (
            <View className="flex-row items-center justify-center gap-2 rounded-xl bg-white" style={{ height: LINK.height, opacity: pressed ? 0.8 : 1 }}>
              <Text numberOfLines={1} className="shrink font-heading text-base text-[#16112b]">{slide.linkLabel || t('stories.more')}</Text>
              <More size={20} color="#16112b" />
            </View>
          )}
        </LinearGradient>
      )}
    </View>
  )
}

/** The bars, the story's name, and the pause and close signs. */
function Head({ story, at, fill, top, paused }: { story: StoryView, at: number, /** The running bar; null on a face that waits. */ fill: SharedValue<number> | null, top: number, paused: boolean }) {
  const Sign = paused ? Play : Pause
  return (
    <LinearGradient colors={['rgba(0,0,0,0.55)', 'transparent']} style={{ position: 'absolute', top: 0, left: 0, right: 0, paddingTop: top + TOP, paddingHorizontal: 12, paddingBottom: 32 }}>
      <View className="flex-row gap-1">
        {story.slides.map((s, i) => (
          <View key={s.id} className="flex-1 overflow-hidden rounded-full bg-white/35" style={{ height: 3 }}>
            {i < at ? <View className="flex-1 bg-white" /> : i === at && fill ? <Bar fill={fill} /> : null}
          </View>
        ))}
      </View>
      <View className="flex-row items-center gap-2.5" style={{ height: 48, marginTop: 6 }}>
        <Image source={{ uri: asset(story.coverUrl) }} style={{ width: 34, height: 34, borderRadius: 17 }} contentFit="cover" accessibilityIgnoresInvertColors />
        <Text numberOfLines={1} className="flex-1 font-body-bold text-base text-white">{story.title}</Text>
        <View className="flex-row" style={{ marginRight: -4 }}>
          <View className="h-12 w-12 items-center justify-center"><Sign size={24} color="white" fill="white" /></View>
          <View className="h-12 w-12 items-center justify-center"><X size={28} color="white" /></View>
        </View>
      </View>
    </LinearGradient>
  )
}

function Bar({ fill }: { fill: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({ width: `${fill.get() * 100}%` }))
  return <Animated.View style={[{ height: '100%', backgroundColor: 'white' }, style]} />
}
