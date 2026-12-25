/** The bar of a screen inside a lesson: an X, the title, and maybe something on the right. */
import type { ReactNode } from 'react'
import { Pressable, View } from 'react-native'
import { X } from 'lucide-react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Text } from '@/components/ui/text'
import { useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'
import { useBottomSpace } from '@/lib/keyboard'

export function TopBar({ title, onBack, right }: { title: string, onBack: () => void, right?: ReactNode }) {
  const { top } = useSafeAreaInsets()
  return (
    <View className="z-10 border-b-2 border-border bg-background" style={{ paddingTop: top }}>
      <View className="h-14 w-full max-w-xl flex-row items-center gap-3 self-center px-4">
        <CloseButton onPress={onBack} />
        <Text numberOfLines={1} className="flex-1 font-heading text-lg text-foreground">{title}</Text>
        {right}
      </View>
    </View>
  )
}

/** The round X that leaves a screen. `light`: on violet. */
export function CloseButton({ onPress, light, label, testID = 'back' }: { onPress: () => void, light?: boolean, label?: string, testID?: string }) {
  const { t } = useI18n()
  const ink = useInk()
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label ?? t('web.close')} testID={testID} hitSlop={6} className={`h-10 w-10 items-center justify-center rounded-full active:opacity-60 ${light ? 'bg-white/20' : 'bg-muted'}`}>
      <X size={20} color={light ? 'white' : ink.muted} />
    </Pressable>
  )
}

/** What to press next, kept at the bottom of the screen. */
export function Foot({ children }: { children: ReactNode }) {
  const space = useBottomSpace()
  return (
    <Animated.View className="border-t-2 border-border bg-background" style={space}>
      <View className="w-full max-w-xl gap-3 self-center px-5 pt-3">{children}</View>
    </Animated.View>
  )
}
