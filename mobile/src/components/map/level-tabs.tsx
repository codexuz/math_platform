/** The levels of a course (A1, A2 … or school grades), one of them shown. Only for courses with several. */
import { useRef } from 'react'
import { Pressable, ScrollView, type ScrollViewInstance } from 'react-native'
import { CircleCheck } from 'lucide-react-native'
import type { PathLevel } from '@site/shared/utils/path'
import { Text } from '@/components/ui/text'

export function LevelTabs({ levels, current, onPick }: { levels: PathLevel[], current: number, onPick: (l: PathLevel) => void }) {
  const list = useRef<ScrollViewInstance>(null)
  return (
    <ScrollView ref={list} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingVertical: 10 }} className="w-full max-w-xl shrink-0 grow-0 self-center" accessibilityRole="radiogroup">
      {levels.map((l) => {
        const on = l.id === current
        return (
          <Pressable
            key={l.id}
            onPress={() => onPick(l)}
            // Keeps the level shown in sight when the row is wider than the screen.
            onLayout={on ? e => list.current?.scrollTo({ x: Math.max(0, e.nativeEvent.layout.x - 80), animated: false }) : undefined}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            testID={`level-${l.id}`}
            className={`h-11 flex-row items-center gap-1.5 rounded-xl border-2 px-4 active:opacity-70 ${on ? 'border-primary bg-primary/10' : 'border-border bg-card'}`}
          >
            {l.done === l.lessons && <CircleCheck size={18} color="#0a9a5b" />}
            <Text className={`font-body-bold text-sm ${on ? 'text-primary' : 'text-foreground'}`}>{l.title}</Text>
          </Pressable>
        )
      })}
    </ScrollView>
  )
}
