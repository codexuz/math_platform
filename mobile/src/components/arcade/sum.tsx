/** A sum and a keypad. A right answer counts as soon as it is typed; a wrong one can be erased or skipped. */
import { useState } from 'react'
import { Pressable, View } from 'react-native'
import { Delete } from 'lucide-react-native'
import type { SumItem } from '@site/shared/utils/arcade'
import { Label } from '@/components/game/label'
import { tile } from '@/components/game/tile'
import { Text } from '@/components/ui/text'
import { tick } from '@/lib/haptics'
import { useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'
import type { Done } from './pick'

const ROWS = [['7', '8', '9'], ['4', '5', '6'], ['1', '2', '3'], ['del', '0', 'skip']]

export function Sum({ item, done, onMove }: { item: SumItem, done: Done, onMove: (typed: string) => void }) {
  const { t } = useI18n()
  const ink = useInk()
  const [typed, setTyped] = useState('')
  /** As many digits as the answer has, and they are not it. */
  const off = !done && typed.length >= item.answer.length
  function press(key: string) {
    if (done) return
    if (key === 'skip') return onMove('')
    tick()
    if (key === 'del') return setTyped(typed.slice(0, -1))
    if (typed.length >= Math.max(4, item.answer.length)) return
    setTyped(typed + key)
    if (typed + key === item.answer) onMove(typed + key)
  }
  const [before, after] = item.show.split('?').map(s => s.trim())
  const size = item.show.length > 14 ? 28 : 34
  const box = done ? (done.right ? 'border-success bg-success-soft' : 'border-destructive bg-destructive/10') : off ? 'border-destructive bg-card' : 'border-primary bg-secondary'
  return (
    <View className="flex-1 gap-3">
      <View className="min-h-28 flex-1 flex-row flex-wrap content-center items-center justify-center gap-2" testID="ask">
        {!!before && <Label label={before} size={size} font="font-heading" />}
        <View className={`h-14 min-w-18 items-center justify-center rounded-2xl border-2 px-3 ${box}`} accessibilityLiveRegion="polite" testID="typed">
          <Text className={`font-heading ${off ? 'text-destructive' : 'text-foreground'}`} style={{ fontSize: size, lineHeight: size * 1.3 }}>{done && !done.right ? item.answer : typed}</Text>
        </View>
        {!!after && <Label label={after} size={size} font="font-heading" />}
      </View>
      <View className="w-full max-w-sm gap-2 self-center">
        {ROWS.map(row => (
          <View key={row[0]} className="flex-row gap-2">
            {row.map(k => (
              <Pressable key={k} onPress={() => press(k)} accessibilityRole="button" accessibilityLabel={k === 'del' ? t('games.erase') : undefined} testID={`key-${k}`} className={`${tile('plain')} min-h-13 min-w-0 flex-1 items-center justify-center active:bg-secondary`}>
                {k === 'del' ? <Delete size={24} color={ink.text} /> : <Text numberOfLines={1} className={k === 'skip' ? 'font-body-bold text-sm text-muted-foreground' : 'font-heading text-2xl text-foreground'}>{k === 'skip' ? t('games.skip') : k}</Text>}
              </Pressable>
            ))}
          </View>
        ))}
      </View>
    </View>
  )
}
