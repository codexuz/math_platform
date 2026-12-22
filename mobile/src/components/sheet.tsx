/** A panel that slides up from the bottom; a tap outside or the back button closes it. */
import type { ReactNode } from 'react'
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, View } from 'react-native'
import Animated, { Easing, SlideInDown } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useI18n } from '@/lib/i18n'

export function Sheet({ open, onClose, children, testID }: { open: boolean, onClose: () => void, children: ReactNode, testID?: string }) {
  const { t } = useI18n()
  const { bottom } = useSafeAreaInsets()
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={t('web.close')} className="absolute inset-0 bg-black/50" />
        <Animated.View entering={SlideInDown.duration(260).easing(Easing.bezier(0.23, 1, 0.32, 1))} testID={testID} className="max-h-[85%] w-full max-w-xl self-center rounded-t-3xl bg-card">
          <View className="mt-2.5 h-1.5 w-10 self-center rounded-full bg-border" />
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: bottom + 20, gap: 14 }}>
            {children}
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  )
}
