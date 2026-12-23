/** The bar of a screen inside a lesson: a back arrow, the title, and maybe something on the right. */
import type { ReactNode } from 'react'
import { Pressable, View } from 'react-native'
import { ArrowLeft } from 'lucide-react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Text } from '@/components/ui/text'
import { useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'

export function TopBar({ title, onBack, right }: { title: string, onBack: () => void, right?: ReactNode }) {
  const { top } = useSafeAreaInsets()
  return (
    <View className="z-10 border-b-2 border-border bg-background" style={{ paddingTop: top }}>
      <View className="h-14 w-full max-w-xl flex-row items-center gap-1 self-center px-2">
        <BackArrow onPress={onBack} />
        <Text numberOfLines={1} className="flex-1 font-heading text-lg text-foreground">{title}</Text>
        {right}
      </View>
    </View>
  )
}

export function BackArrow({ onPress, light }: { onPress: () => void, light?: boolean }) {
  const { t } = useI18n()
  const ink = useInk()
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={t('player.back')} testID="back" className="h-12 w-12 items-center justify-center rounded-full active:opacity-60">
      <ArrowLeft size={26} color={light ? 'white' : ink.muted} />
    </Pressable>
  )
}

/** What to press next, kept at the bottom of the screen. */
export function Foot({ children }: { children: ReactNode }) {
  const { bottom } = useSafeAreaInsets()
  return (
    <View className="border-t-2 border-border bg-background" style={{ paddingBottom: Math.max(bottom, 12) }}>
      <View className="w-full max-w-xl gap-3 self-center px-5 pt-3">{children}</View>
    </View>
  )
}
