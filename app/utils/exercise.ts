/** How an exercise stands, in a few words, and its colours. */
type T = (key: string, vars?: Record<string, unknown>) => string
export function standing(x: Pick<ExerciseCard, 'form' | 'state' | 'best' | 'pass'>, t: T): string {
  if (x.state === 'passed') return x.form === 'game' ? t('task.state.played') : t('task.state.passed', { n: x.best ?? 0 })
  if (x.state === 'again') return x.form === 'game' && !x.pass ? t('task.state.new') : t('task.state.again', { n: x.best ?? 0, m: x.pass })
  return t(`task.state.${x.state}`)
}
export const STATE_TONE: Record<ExerciseState, string> = {
  new: 'text-muted', going: 'text-primary', waiting: 'text-primary', passed: 'text-success', again: 'text-orange-700 dark:text-orange-300', spent: 'text-muted'
}
