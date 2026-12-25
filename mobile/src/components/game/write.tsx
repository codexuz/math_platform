/** Type the answer. Letters an ordinary keyboard hides are offered under it; a sentence is marked word by word. */
import { useRef, useState } from 'react'
import { Pressable, TextInput, View } from 'react-native'
import { extraLetters, markWords } from '@site/shared/look'
import type { WriteRound } from '@site/shared/utils/rounds'
import { Text } from '@/components/ui/text'
import { useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'
import { tick } from '@/lib/haptics'
import { CheckBar } from './check-bar'
import { tile } from './tile'
import type { GameProps } from './types'

export function WriteGame({ round, onMove, done }: GameProps<WriteRound>) {
  const { t } = useI18n()
  const ink = useInk()
  const [text, setText] = useState('')
  const [focused, setFocused] = useState(false)
  const caret = useRef<{ start: number, end: number } | null>(null)
  const letters = round.number ? [] : extraLetters(round.lang)
  const marks = done && !done.right && round.answers[0]!.includes(' ') ? markWords(text, round.answers[0]!) : []
  const label = t(round.number ? 'play.number' : 'play.write')

  function add(letter: string) {
    tick()
    const { start, end } = caret.current ?? { start: text.length, end: text.length }
    setText(text.slice(0, start) + letter + text.slice(end))
    caret.current = { start: start + letter.length, end: start + letter.length }
  }
  const check = () => { if (!done && text.trim()) onMove(text.trim()) }
  return (
    <View className="flex-1 justify-between gap-5">
      <View className="gap-3">
        <TextInput
          value={text}
          onChangeText={setText}
          onSelectionChange={(e) => { caret.current = e.nativeEvent.selection }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onSubmitEditing={check}
          editable={!done}
          placeholder={label}
          placeholderTextColor={ink.muted}
          accessibilityLabel={label}
          inputMode={round.number ? 'numeric' : 'text'}
          maxLength={round.number ? 12 : 200}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          spellCheck={false}
          returnKeyType="done"
          testID="write"
          className={`h-16 px-4 text-center font-body-bold text-foreground web:outline-none ${round.number ? 'text-3xl' : 'text-xl'} ${tile(done ? (done.right ? 'ok' : 'bad') : 'plain')} ${focused && !done ? 'border-primary' : ''}`}
        />
        {!!letters.length && !done && (
          <View className="flex-row flex-wrap justify-center gap-1.5">
            {letters.map(l => <Pressable key={l} onPress={() => add(l)} accessibilityRole="button" className={`h-11 w-11 items-center justify-center active:opacity-70 ${tile('plain')}`}><Text className="font-body-semibold text-lg text-foreground">{l}</Text></Pressable>)}
          </View>
        )}
        {!!marks.length && (
          <View className="flex-row flex-wrap justify-center gap-x-2 gap-y-1" testID="marks">
            {marks.map((w, i) => <Text key={i} className={`font-body-semibold text-lg ${w.right ? 'text-success-strong' : 'text-destructive line-through'}`}>{w.text}</Text>)}
          </View>
        )}
      </View>
      {!done && <CheckBar ready={!!text.trim()} onCheck={check} />}
    </View>
  )
}
