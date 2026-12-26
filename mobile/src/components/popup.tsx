/**
 * News and ads that come up over a screen: a sheet from the bottom, or a page of their own. A ring counts the
 * seconds the admin chose; only then can they be closed. The way on (their button) is open from the start.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { AccessibilityInfo, Modal, Pressable, ScrollView, View } from 'react-native'
import { Image } from 'expo-image'
import { X } from 'lucide-react-native'
import Animated, { Easing, ReduceMotion, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Circle } from 'react-native-svg'
import { isPopup, type AdPlacement, type PublicAd } from '@site/shared/utils/ads'
import { Sheet } from '@/components/sheet'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonText } from '@/components/ui/button'
import { api, asset } from '@/lib/api'
import { tick } from '@/lib/haptics'
import { useI18n } from '@/lib/i18n'
import { openLink } from '@/lib/links'

/** `free`: asked right before it comes up, for a screen that may have opened something of its own meanwhile. */
type Show = (placement: AdPlacement, free?: () => boolean) => Promise<void>
const Ctx = createContext<Show>(async () => {})
/** Shows what is due in a place, if anything, and resolves once it is closed. A screen it leads to opens after that, on top. */
export const usePopup = () => useContext(Ctx)

/** Long enough for a sheet or a page to be gone, so the next thing can come up. */
const GONE = 320

export function PopupProvider({ children }: { children: ReactNode }) {
  const { locale } = useI18n()
  const [up, setUp] = useState<{ ad: PublicAd, placement: AdPlacement } | null>(null)
  /** Kept while it goes. */
  const [ad, setAd] = useState<PublicAd | null>(null)
  const [left, setLeft] = useState(0)
  const done = useRef<(() => void) | null>(null)
  const busy = useRef(false)

  const show = useCallback<Show>(async (placement, free) => {
    if (busy.current) return
    busy.current = true
    try {
      const got = (await api<{ ad: PublicAd | null }>('/api/ads/serve', { query: { placement, lang: locale } })).ad
      if (!got || !isPopup(got.format)) return
      // The picture is there when it comes up.
      if (got.imageUrl) await Promise.race([Image.prefetch(asset(got.imageUrl)), new Promise(r => setTimeout(r, 2500))]).catch(() => {})
      if (free && !free()) return
      await new Promise<void>((resolve) => {
        done.current = resolve
        setAd(got)
        setLeft(got.countdownSec)
        setUp({ ad: got, placement })
        api('/api/ads/view', { method: 'POST', body: { id: got.id, placement } }).catch(() => {})
      })
    } catch {
      // It never stands in the way of the screen behind it.
    } finally {
      busy.current = false
    }
  }, [locale])

  const counting = !!up && left > 0
  useEffect(() => {
    if (!counting) return
    const id = setInterval(() => setLeft(n => Math.max(0, n - 1)), 1000)
    return () => clearInterval(id)
  }, [counting])

  const close = useCallback(() => {
    setUp(null)
    setTimeout(() => { done.current?.(); done.current = null }, GONE)
  }, [])
  const tryClose = () => { if (left <= 0) close() }
  const go = () => {
    if (!up?.ad.url) return tryClose()
    const { url, id } = up.ad
    tick()
    close()
    setTimeout(() => openLink(url, `/api/ads/click/${id}`), GONE)
  }

  return (
    <Ctx.Provider value={show}>
      {children}
      <Sheet open={up?.ad.format === 'sheet'} onClose={tryClose} testID="popup-sheet">
        {ad && <SheetBody ad={ad} left={left} onClose={tryClose} onGo={go} />}
      </Sheet>
      <Modal visible={up?.ad.format === 'interstitial'} animationType="slide" onRequestClose={tryClose} statusBarTranslucent navigationBarTranslucent>
        {ad && <Page ad={ad} left={left} onClose={tryClose} onGo={go} />}
      </Modal>
    </Ctx.Provider>
  )
}

interface Body { ad: PublicAd, left: number, onClose: () => void, onGo: () => void }

function SheetBody({ ad, left, onClose, onGo }: Body) {
  return (
    <>
      {ad.imageUrl
        ? (
            <View>
              <Image source={{ uri: asset(ad.imageUrl) }} style={{ width: '100%', aspectRatio: 16 / 9, borderRadius: 16 }} contentFit="cover" accessibilityIgnoresInvertColors />
              <View className="absolute right-3 top-3"><Countdown left={left} total={ad.countdownSec} onClose={onClose} /></View>
            </View>
          )
        : <View className="self-end"><Countdown left={left} total={ad.countdownSec} onClose={onClose} /></View>}
      <View className="gap-2"><Words ad={ad} /></View>
      <Way ad={ad} left={left} onClose={onClose} onGo={onGo} />
    </>
  )
}

function Page({ ad, left, onClose, onGo }: Body) {
  const { top, bottom } = useSafeAreaInsets()
  return (
    <View className="flex-1 bg-background" testID="popup-page">
      <View className="flex-1 bg-muted">
        {ad.imageUrl && <Image source={{ uri: asset(ad.imageUrl) }} style={{ flex: 1 }} contentFit="cover" accessibilityIgnoresInvertColors />}
        <View className="absolute right-4" style={{ top: top + 12 }}><Countdown left={left} total={ad.countdownSec} onClose={onClose} /></View>
      </View>
      <View className="w-full max-w-xl self-center" style={{ maxHeight: '52%', paddingBottom: Math.max(bottom, 16) }}>
        <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} alwaysBounceVertical={false} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, gap: 8 }}><Words ad={ad} large /></ScrollView>
        <View className="px-5 pt-5"><Way ad={ad} left={left} onClose={onClose} onGo={onGo} /></View>
      </View>
    </View>
  )
}

function Words({ ad, large }: { ad: PublicAd, large?: boolean }) {
  const { t } = useI18n()
  const news = ad.kind === 'news'
  return (
    <>
      <View className="flex-row items-center gap-2">
        <View className={`rounded-md px-2 py-0.5 ${news ? 'bg-primary-soft' : 'bg-muted'}`}><Text className={`font-body-bold text-sm ${news ? 'text-secondary-foreground' : 'text-foreground'}`}>{t(news ? 'ads.news' : 'ads.label')}</Text></View>
        {!!ad.advertiser && <Text numberOfLines={1} className="shrink text-sm text-muted-foreground">{ad.advertiser}</Text>}
      </View>
      <Heading size={large ? '2xl' : 'xl'}>{ad.title}</Heading>
      {!!ad.body && <Text className="text-base text-muted-foreground">{ad.body}</Text>}
    </>
  )
}

function Way({ ad, left, onClose, onGo }: Body) {
  const { t } = useI18n()
  return ad.url
    ? <Button size="lg" onPress={onGo} testID="popup-go"><ButtonText>{ad.cta || t('stories.more')}</ButtonText></Button>
    : <Button size="lg" onPress={onClose} isDisabled={left > 0} testID="popup-got"><ButtonText>{left > 0 ? t('ads.wait', { n: left }) : t('ads.got')}</ButtonText></Button>
}

const R = 20
const TURN = 2 * Math.PI * R
const Run = Animated.createAnimatedComponent(Circle)

/** The seconds left inside a ring that runs out; then a cross. */
function Countdown({ left, total, onClose }: { left: number, total: number, onClose: () => void }) {
  const { t } = useI18n()
  const gone = useSharedValue(0)
  useEffect(() => {
    // Time is what it shows, so it runs with reduced motion too.
    gone.set(withTiming(1, { duration: total * 1000, easing: Easing.linear, reduceMotion: ReduceMotion.Never }))
  }, [gone, total])
  const ring = useAnimatedProps(() => ({ strokeDashoffset: TURN * gone.get() }))
  const over = left <= 0
  useEffect(() => { if (over && total) AccessibilityInfo.announceForAccessibility(t('ads.close')) }, [over, total, t])
  return (
    <Pressable onPress={onClose} disabled={!over} hitSlop={8} accessibilityRole="button" accessibilityState={{ disabled: !over }} accessibilityLabel={over ? t('ads.close') : t('ads.wait', { n: left })} testID="popup-close" className="h-11 w-11 items-center justify-center rounded-full bg-black/55 active:bg-black/75">
      {over
        ? <X size={24} color="white" />
        : (
            <>
              <Svg width={44} height={44} viewBox="0 0 48 48" style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
                <Circle cx={24} cy={24} r={R} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth={3.5} />
                <Run cx={24} cy={24} r={R} fill="none" stroke="white" strokeWidth={3.5} strokeLinecap="round" strokeDasharray={`${TURN}`} animatedProps={ring} />
              </Svg>
              <Text className="font-heading text-base text-white">{left}</Text>
            </>
          )}
    </Pressable>
  )
}
