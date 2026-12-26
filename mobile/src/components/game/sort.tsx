/** A table: each row is a card, each column a group. Mark the group of every card, then check. */
import { useState } from 'react'
import { Pressable, View } from 'react-native'
import { Check, X } from 'lucide-react-native'
import type { SortRound } from '@site/shared/utils/rounds'
import { Text } from '@/components/ui/text'
import { useI18n } from '@/lib/i18n'
import { tick } from '@/lib/haptics'
import { CheckBar } from './check-bar'
import { Label } from './label'
import type { GameProps } from './types'

export function SortGame({ round, onMove, done }: GameProps<SortRound>) {
  const { t } = useI18n()
  const [groups, setGroups] = useState<(number | null)[]>(() => round.cards.map(() => null))
  const names = round.bins.map(b => (b.startsWith('=') ? b.slice(1) : t(`bins.${b}`)))
  // Three groups are narrower, so that the word keeps room to stand on one line.
  const width = names.length > 2 ? 64 : 88
  return (
    <View className="flex-1 justify-between gap-5">
      <View className="overflow-hidden rounded-2xl border border-border bg-card">
        <View className="flex-row items-end gap-1 bg-muted px-3 py-2.5" aria-hidden>
          <View className="flex-1" />
          {names.map(n => <View key={n} style={{ width }}><Label label={n} size={names.length > 2 ? 12 : 14} font="font-body-bold" center /></View>)}
        </View>
        {round.cards.map((c, i) => (
          <View key={i} className={`flex-row items-center gap-1 border-t border-border px-3 ${done && groups[i] !== c.bin ? 'bg-destructive/5' : ''}`} accessibilityRole="radiogroup" accessibilityLabel={c.label} testID={`row-${i}`}>
            <View className="min-w-0 flex-1 py-1.5">
              <Label label={c.label} />
              {!!c.sub && <Text className="text-sm text-muted-foreground">{c.sub}</Text>}
            </View>
            {names.map((n, k) => {
              const mine = groups[i] === k
              const ok = !!done && c.bin === k
              return (
                <Pressable
                  key={k}
                  disabled={!!done}
                  onPress={() => { tick(); setGroups(groups.map((g, x) => (x === i ? k : g))) }}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: mine, disabled: !!done }}
                  accessibilityLabel={`${c.label}: ${n}`}
                  testID={`put-${i}-${k}`}
                  className="h-13 items-center justify-center active:opacity-60"
                  style={{ width }}
                >
                  <View className={`h-7 w-7 items-center justify-center rounded-full border-2 ${ok ? 'border-success bg-success' : mine ? (done ? 'border-destructive bg-destructive' : 'border-primary bg-primary') : 'border-border'}`}>
                    {ok || (mine && !done) ? <Check size={18} color="white" strokeWidth={3} /> : mine && <X size={18} color="white" strokeWidth={3} />}
                  </View>
                </Pressable>
              )
            })}
          </View>
        ))}
      </View>
      {!done && <CheckBar ready={groups.every(g => g !== null)} onCheck={() => onMove(groups.map(g => g ?? -1))} />}
    </View>
  )
}
