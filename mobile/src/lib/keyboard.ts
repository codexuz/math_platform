/** The keyboard: whether it is up, and the free space to keep at the bottom of the screen. */
import { useEffect, useState } from 'react'
import { Keyboard, Platform } from 'react-native'
import { useKeyboardHandler } from 'react-native-keyboard-controller'
import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

export function useTyping() {
  const [typing, setTyping] = useState(false)
  useEffect(() => {
    const [show, hide] = Platform.OS === 'ios' ? ['keyboardWillShow', 'keyboardWillHide'] as const : ['keyboardDidShow', 'keyboardDidHide'] as const
    const subs = [Keyboard.addListener(show, () => setTyping(true)), Keyboard.addListener(hide, () => setTyping(false))]
    return () => subs.forEach(s => s.remove())
  }, [])
  return typing
}

/**
 * The style for an `Animated.View` at the bottom of a `KeyboardView`: the home indicator's space, which
 * the keyboard takes over as it slides up, frame by frame, so nothing jumps.
 */
export function useBottomSpace(least = 12) {
  const { bottom } = useSafeAreaInsets()
  const rest = Math.max(bottom, least)
  const up = useSharedValue(0)
  useKeyboardHandler({
    onMove: (e) => { 'worklet'; up.set(e.progress) },
    onInteractive: (e) => { 'worklet'; up.set(e.progress) },
    onEnd: (e) => { 'worklet'; up.set(e.progress) },
  }, [])
  return useAnimatedStyle(() => ({ paddingBottom: rest + (least - rest) * up.get() }))
}
