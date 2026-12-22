/** The logo: π on a violet tile and the name; white on the brand violet. */
import { View } from 'react-native'
import { Text } from '@/components/ui/text'

export function Brand({ onBrand = false }: { onBrand?: boolean }) {
  return (
    <View className="flex-row items-center gap-2">
      <View className={`h-9 w-9 items-center justify-center rounded-xl ${onBrand ? 'bg-white' : 'bg-primary'}`}>
        <Text className={`font-heading text-xl ${onBrand ? 'text-brand' : 'text-white'}`}>π</Text>
      </View>
      <Text className={`font-heading text-xl ${onBrand ? 'text-white' : 'text-foreground'}`}>
        Math<Text className={`font-heading text-xl ${onBrand ? 'text-white/75' : 'text-primary'}`}>mee</Text>
      </Text>
    </View>
  )
}
