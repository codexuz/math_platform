/** The keyboard: whether it is up, and the free space to keep at the bottom of the screen. */
import { useEffect, useState } from 'react'
import { Keyboard, Platform } from 'react-native'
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

/** The home indicator's space, or none while the keyboard covers it. */
export function useBottomSpace(least = 12) {
  const { bottom } = useSafeAreaInsets()
  return useTyping() ? least : Math.max(bottom, least)
}
