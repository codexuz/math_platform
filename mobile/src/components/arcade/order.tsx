/** Words to tap into a sentence, or the steps of a sum to tap in their order; checked once all are placed. */
import { useState } from 'react'
import { Pressable, ScrollView, View } from 'react-native'
import type { OrderItem } from '@site/shared/utils/arcade'
import { Label } from '@/components/game/label'
import { tile } from '@/components/game/tile'
import { Text } from '@/components/ui/text'
import { tick } from '@/lib/haptics'
import { useI18n } from '@/lib/i18n'
import type { Done } from './pick'

export function Order({ item, done, onMove }: { item: OrderItem, done: Done, onMove: (order: number[]) => void }) {
  const { t } = useI18n()
  const [placed, setPlaced] = useState<number[]>([])
  const { stack } = item
  const chip = `${tile('plain')} px-3 active:opacity-80 ${stack ? 'min-h-11 flex-row items-center gap-3' : 'min-h-11 justify-center'}`
  const flow = stack ? 'gap-2' : `${item.rtl ? 'flex-row-reverse' : 'flex-row'} flex-wrap gap-2`
  function put(i: number) {
    if (done || placed.includes(i)) return
    const now = [...placed, i]
    setPlaced(now)
    tick()
    if (now.length === item.tiles.length) onMove(now)
  }
  return (
    <ScrollView className="flex-1" contentContainerClassName="gap-3 pb-2" alwaysBounceVertical={false} showsVerticalScrollIndicator={false}>
      <View className={stack ? 'py-2' : 'py-1'} testID="ask"><Label label={item.show} size={stack ? 26 : 19} font="font-heading" center /></View>
      <View className={`${flow} rounded-2xl border-2 border-dashed p-2.5 ${stack ? '' : 'min-h-28 content-start'} ${!done ? 'border-border' : done.right ? 'border-success bg-success-soft' : 'border-destructive bg-destructive/10'}`} style={stack ? { minHeight: item.tiles.length * 52 + 16 } : undefined} testID="placed">
        {placed.map((i, k) => (
          <Pressable key={i} onPress={() => { if (!done) setPlaced(placed.filter(x => x !== i)) }} accessibilityRole="button" className={chip}>
            {stack && <View className="h-6 w-6 items-center justify-center rounded-full bg-secondary"><Text className="font-body-bold text-sm leading-tight text-secondary-foreground">{k + 1}</Text></View>}
            <Text className="font-body-bold text-lg leading-tight text-foreground">{item.tiles[i]}</Text>
          </Pressable>
        ))}
      </View>
      {done && !done.right
        ? <View className="rounded-xl bg-success-soft px-4 py-3" accessibilityLiveRegion="polite" testID="fix"><Text className="font-body-bold text-base text-foreground">{t('games.was', { text: (stack ? '\n' : '') + item.answer.join(item.join) })}</Text></View>
        : (
            <View className={`${flow} ${stack ? '' : 'justify-center'}`}>
              {item.tiles.map((word, i) => (
                <Pressable key={i} onPress={() => put(i)} disabled={placed.includes(i)} accessibilityRole="button" className={chip} style={{ opacity: placed.includes(i) ? 0 : 1 }} testID={`tile-${i}`}>
                  <Text className="font-body-bold text-lg leading-tight text-foreground">{word}</Text>
                </Pressable>
              ))}
            </View>
          )}
    </ScrollView>
  )
}
