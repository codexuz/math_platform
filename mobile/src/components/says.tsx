/** Böta with a word to the learner. */
import { View } from 'react-native'
import { Text } from '@/components/ui/text'
import { Mascot, type Art } from './mascot'

export function Says({ text, pose = 'mascot' }: { text: string, pose?: Art }) {
  return (
    <View className="flex-row items-center gap-3">
      <Mascot name={pose} size={64} />
      <View className="flex-1 justify-center">
        <View className="rounded-2xl border-2 border-border bg-card px-3.5 py-2.5"><Text className="font-body-semibold text-base leading-snug text-foreground">{text}</Text></View>
        <View className="absolute -left-[7px] h-4 w-4 rotate-45 border-b-2 border-l-2 border-border bg-card" />
      </View>
    </View>
  )
}
