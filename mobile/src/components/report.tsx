/** "Something is wrong with this question": a reason and an optional note for the teachers. */
import { useState } from 'react'
import { Pressable, TextInput, View } from 'react-native'
import { Flag } from 'lucide-react-native'
import { REPORT_REASONS, type ReportReason } from '@site/shared/utils/given'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { Choice } from '@/components/choice'
import { Sheet } from '@/components/sheet'
import { Notice } from '@/components/state'
import { api } from '@/lib/api'
import { problem } from '@/lib/attempts'
import { useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'

/** Questions reported since the app was opened, so the button stays "sent" wherever it shows. */
const sent = new Set<number>()

export function Report({ questionId }: { questionId: number }) {
  const { t } = useI18n()
  const ink = useInk()
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState<ReportReason>('wrong_answer')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(() => sent.has(questionId))
  const [failed, setFailed] = useState<string | null>(null)

  async function send() {
    setBusy(true)
    setFailed(null)
    try {
      await api(`/api/questions/${questionId}/report`, { method: 'POST', body: { reason, note: note.trim() || undefined } })
      sent.add(questionId)
      setDone(true)
    } catch (e) {
      setFailed(problem(e, t))
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <Pressable onPress={() => setOpen(true)} disabled={done} hitSlop={6} accessibilityRole="button" accessibilityLabel={t(done ? 'fb.sent' : 'fb.report')} testID="report" className="h-10 w-10 items-center justify-center rounded-full active:bg-muted">
        <Flag size={20} color={done ? ink.primary : ink.muted} fill={done ? ink.primary : 'none'} />
      </Pressable>
      <Sheet open={open} onClose={() => setOpen(false)} testID="report-sheet">
        {done
          ? (
              <>
                <Text className="text-center font-body-bold text-lg text-foreground">{t('fb.thanks')}</Text>
                <Button size="lg" onPress={() => setOpen(false)}><ButtonText>{t('web.close')}</ButtonText></Button>
              </>
            )
          : (
              <>
                <Heading size="xl">{t('fb.report')}</Heading>
                <View className="gap-2" accessibilityRole="radiogroup">
                  {REPORT_REASONS.map(r => <Choice key={r} selected={reason === r} onPress={() => setReason(r)} className="min-h-12 justify-center px-4 py-2.5"><Text className="font-body-semibold text-base text-foreground">{t(`fb.reason.${r}`)}</Text></Choice>)}
                </View>
                <TextInput value={note} onChangeText={setNote} multiline maxLength={500} placeholder={t('fb.note')} placeholderTextColor={ink.muted} accessibilityLabel={t('fb.note')} textAlignVertical="top" style={{ minHeight: 76 }} className="rounded-xl bg-input p-4 font-body text-base text-foreground web:outline-none" />
                <Notice text={failed} />
                <Button size="lg" onPress={send} isDisabled={busy} testID="report-send">{busy ? <ButtonSpinner color="white" /> : <ButtonText>{t('fb.send')}</ButtonText>}</Button>
              </>
            )}
      </Sheet>
    </>
  )
}
