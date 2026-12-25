/**
 * A panel that slides up from the bottom; a tap outside or the back button closes it. While it slides
 * away it keeps showing what it held, so callers may drop their data the moment they close it.
 * One sheet at a time: to go from one to the next, change what is inside the same sheet and its `page`,
 * which starts at the top again.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Keyboard, Modal, Pressable, ScrollView, useWindowDimensions, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { KeyboardView } from '@/components/keyboard-view'
import { useI18n } from '@/lib/i18n'
import { useBottomSpace } from '@/lib/keyboard'

const IN = 280
const OUT = 200
const CURVE = Easing.bezier(0.23, 1, 0.32, 1)

export function Sheet({ open, onClose, children, page, testID }: { open: boolean, onClose: () => void, children: ReactNode, page?: string | null, testID?: string }) {
  const [mounted, setMounted] = useState(open)
  const [kept, setKept] = useState({ children, page })
  if (open && !mounted) setMounted(true)
  if (open && (kept.children !== children || kept.page !== page)) setKept({ children, page })

  /** 0 below the screen, 1 in place. */
  const up = useSharedValue(0)
  /** The window is there, so the slide can be seen. */
  const ready = useRef(false)
  const rise = () => up.set(withTiming(1, { duration: IN, easing: CURVE }))
  useEffect(() => {
    if (open) {
      // Opened again before it was gone.
      if (ready.current) up.set(withTiming(1, { duration: IN, easing: CURVE }))
      return
    }
    Keyboard.dismiss()
    up.set(withTiming(0, { duration: OUT, easing: Easing.in(Easing.quad) }))
    const gone = setTimeout(() => { ready.current = false; setMounted(false) }, OUT + 20)
    return () => clearTimeout(gone)
  }, [open, up])

  if (!mounted) return null
  return (
    <Modal visible transparent animationType="none" onShow={() => { ready.current = true; rise() }} onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <Panel up={up} open={open} onClose={onClose} page={open ? page : kept.page} testID={testID}>{open ? children : kept.children}</Panel>
    </Modal>
  )
}

function Panel({ up, open, onClose, children, page, testID }: { up: ReturnType<typeof useSharedValue<number>>, open: boolean, onClose: () => void, children: ReactNode, page?: string | null, testID?: string }) {
  const { t } = useI18n()
  const { height } = useWindowDimensions()
  const space = useBottomSpace(16)
  const tall = useSharedValue(height)
  const shade = useAnimatedStyle(() => ({ opacity: up.get() }))
  const slide = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - up.get()) * tall.get() }] }))
  return (
    <View style={{ flex: 1 }} pointerEvents={open ? 'auto' : 'none'}>
      <Animated.View style={[{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }, shade]}>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={t('web.close')} className="flex-1 bg-black/50" />
      </Animated.View>
      <KeyboardView end>
        <Animated.View onLayout={e => tall.set(e.nativeEvent.layout.height)} style={slide} testID={testID} className="max-h-[85%] w-full max-w-xl self-center rounded-t-3xl bg-card">
          <View className="mt-2.5 h-1.5 w-10 self-center rounded-full bg-border" />
          <ScrollView key={page} keyboardShouldPersistTaps="handled" alwaysBounceVertical={false} contentContainerStyle={{ padding: 20, paddingBottom: 4, gap: 14 }}>
            {children}
          </ScrollView>
          <Animated.View style={space} />
        </Animated.View>
      </KeyboardView>
    </View>
  )
}
