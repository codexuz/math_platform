/** Two or more views of one page, side by side; the violet thumb slides to the one shown. */
import { useEffect } from 'react'
import { Pressable, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { Text } from '@/components/ui/text'
import { tick } from '@/lib/haptics'

export function Segment<T extends string>({ items, value, onChange }: { items: { value: T, label: string }[], value: T, onChange: (v: T) => void }) {
  const at = items.findIndex(i => i.value === value)
  const width = useSharedValue(0)
  const place = useSharedValue(at)
  useEffect(() => { place.set(withTiming(at, { duration: 220, easing: Easing.bezier(0.23, 1, 0.32, 1) })) }, [at, place])
  const n = items.length
  const thumb = useAnimatedStyle(() => ({ width: width.get() / n, transform: [{ translateX: (place.get() * width.get()) / n }] }))
  return (
    <View className="rounded-2xl bg-primary/15 p-1">
      <View className="flex-row" accessibilityRole="tablist" onLayout={e => width.set(e.nativeEvent.layout.width)}>
        <Animated.View style={thumb} className="absolute bottom-0 top-0 rounded-xl bg-primary" />
        {items.map(i => (
          <Pressable key={i.value} onPress={() => { if (i.value !== value) { tick(); onChange(i.value) } }} accessibilityRole="tab" accessibilityState={{ selected: i.value === value }} testID={`segment-${i.value}`} className="h-11 flex-1 items-center justify-center px-2">
            <Text numberOfLines={1} className={`font-body-bold text-base ${i.value === value ? 'text-white' : 'text-secondary-foreground'}`}>{i.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
