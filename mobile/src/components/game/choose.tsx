/** Choose the right answer, mark every right one, or say whether a statement is true. */
import { useState } from 'react'
import { Pressable, useWindowDimensions, View } from 'react-native'
import { Check, X } from 'lucide-react-native'
import { inTwos, longish, NARROW } from '@site/shared/look'
import type { ChooseRound, Face, SelectRound, TrueFalseRound } from '@site/shared/utils/rounds'
import { Text } from '@/components/ui/text'
import { useI18n } from '@/lib/i18n'
import { tick } from '@/lib/haptics'
import { CheckBar } from './check-bar'
import { Label } from './label'
import { tile } from './tile'
import type { GameProps } from './types'

export function ChooseGame({ round, onMove, done }: GameProps<ChooseRound | TrueFalseRound | SelectRound>) {
  const { t } = useI18n()
  const [picked, setPicked] = useState<number[]>([])
  const many = round.game === 'select'
  const truth = round.game === 'truefalse'
  const { width } = useWindowDimensions()
  const twos = truth || (inTwos(round) && (width >= NARROW || !longish(round)))
  const options: Face[] = truth ? [{ label: t('play.true') }, { label: t('play.false') }] : round.options
  const right = round.game === 'select' ? round.right : [round.game === 'truefalse' ? (round.right ? 0 : 1) : round.right]

  const tap = (i: number) => {
    tick()
    setPicked(many ? (picked.includes(i) ? picked.filter(x => x !== i) : [...picked, i]) : [i])
  }
  return (
    <View className="flex-1 justify-between gap-5">
      <View className={twos ? 'flex-row flex-wrap justify-between gap-y-2.5' : 'gap-2.5'} accessibilityRole={many ? undefined : 'radiogroup'}>
        {options.map((o, i) => {
          const on = picked.includes(i)
          const ok = right.includes(i)
          return (
            <Pressable
              key={i}
              disabled={!!done}
              onPress={() => tap(i)}
              accessibilityRole={many ? 'checkbox' : 'radio'}
              accessibilityState={{ checked: on, disabled: !!done }}
              accessibilityLabel={o.sub ? `${o.label}, ${o.sub}` : o.label}
              testID={`option-${i}`}
              className={`flex-row items-center gap-3 px-3.5 py-2.5 ${twos ? 'min-h-16 w-[48.5%]' : 'min-h-14'} ${tile(!done ? (on ? 'on' : 'plain') : ok ? 'ok' : on ? 'bad' : 'off')}`}
            >
              <View className={`h-7 w-7 items-center justify-center border-2 ${many ? 'rounded-md' : 'rounded-lg'} ${done && ok ? 'border-success bg-success' : done && on ? 'border-destructive bg-destructive' : on ? 'border-primary bg-primary' : 'border-border'}`} aria-hidden>
                {(done ? ok || on : many && on)
                  ? (done && !ok ? <X size={18} color="white" strokeWidth={3} /> : <Check size={18} color="white" strokeWidth={3} />)
                  : !many && <Text className={`font-body-bold text-sm ${on ? 'text-white' : 'text-muted-foreground'}`}>{'ABCDEF'[i]}</Text>}
              </View>
              <View className="min-w-0 flex-1 flex-row flex-wrap items-center gap-x-2">
                <Label label={o.label} size={twos && !truth ? 20 : 18} />
                {!!o.sub && <Text className="text-base text-muted-foreground">{o.sub}</Text>}
              </View>
            </Pressable>
          )
        })}
      </View>
      {!done && <CheckBar ready={picked.length > 0} onCheck={() => onMove(many ? picked : truth ? 1 - picked[0]! : picked[0]!)} />}
    </View>
  )
}
