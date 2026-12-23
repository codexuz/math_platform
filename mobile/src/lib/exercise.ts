/** How an exercise stands, in a few words, with its picture and colours. */
import { BookOpenText, Gamepad2, Headphones, PencilLine, type LucideIcon } from 'lucide-react-native'
import type { ExerciseCard, ExerciseForm, ExerciseState } from '@site/shared/utils/exercises'

type T = (key: string, vars?: Record<string, string | number>) => string

export function standing(x: Pick<ExerciseCard, 'form' | 'state' | 'best' | 'pass'>, t: T): string {
  if (x.state === 'passed') return x.form === 'game' ? t('task.state.played') : t('task.state.passed', { n: x.best ?? 0 })
  if (x.state === 'again') return x.form === 'game' && !x.pass ? t('task.state.new') : t('task.state.again', { n: x.best ?? 0, m: x.pass })
  return t(`task.state.${x.state}`)
}
export const STATE_TEXT: Record<ExerciseState, string> = {
  new: 'text-muted-foreground', going: 'text-secondary-foreground', waiting: 'text-secondary-foreground', passed: 'text-success-strong', again: 'text-flame-strong', spent: 'text-muted-foreground',
}
export const FORM_ICON: Record<ExerciseForm, LucideIcon> = { quiz: PencilLine, reading: BookOpenText, listening: Headphones, game: Gamepad2 }
export const outOfTries = (x: { openTry: number | null, tries: number | null, used: number }) => !x.openTry && x.tries !== null && x.used >= x.tries
