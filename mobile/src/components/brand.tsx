/** The logo: Böta's head on a violet tile and the name; on white over the brand violet. */
import { View } from 'react-native'
import { Image } from 'expo-image'
import { Text } from '@/components/ui/text'
import { ART } from '@/components/mascot'

export function Brand({ onBrand = false }: { onBrand?: boolean }) {
  return (
    <View className="flex-row items-center gap-2">
      <View className={`h-9 w-9 items-center justify-center rounded-xl ${onBrand ? 'bg-white' : 'bg-primary'}`}>
        <Image source={ART.logo} style={{ width: 32, height: 32 }} contentFit="contain" accessibilityIgnoresInvertColors />
      </View>
      <Text className={`font-heading text-xl ${onBrand ? 'text-white' : 'text-foreground'}`}>
        Böta<Text className={`font-heading text-xl ${onBrand ? 'text-white/75' : 'text-primary'}`}>loğim</Text>
      </Text>
    </View>
  )
}
