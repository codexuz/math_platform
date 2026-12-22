/** The course builder's working copies of a lesson's exercises, and what each still needs. */
export type ActivityForm = (Omit<MathsSpec, 'max' | 'tables' | 'dens'> & { max: number, tables: number[], dens: number[] }) | WordsSpec | { type: 'sentences', items: { key: number, text: string, sub: string, meaning: Loc3 }[] }
export interface ActivityItem { key: number, data: ActivityForm }

export const newSentence = () => ({ key: formKey(), text: '', sub: '', meaning: loc3(null) })

export function emptyActivity(type: Activity['type'], skill: MathsSkill = 'add'): ActivityItem {
  return { key: formKey(), data: type === 'maths'
    ? { type, skill, games: [...SKILL_GAMES[skill]], max: 20, tables: [2, 3], dens: [2, 4] }
    : type === 'words' ? { type, words: [], games: [...WORD_GAMES], sortBy: 'category' } : { type, items: [newSentence()] } }
}
export function activityItem(a: Activity): ActivityItem {
  const data = JSON.parse(JSON.stringify(a)) as Activity
  return { key: formKey(), data: data.type === 'maths'
    ? { ...data, max: data.max ?? 20, tables: data.tables ?? [2, 3], dens: data.dens ?? [2, 4] }
    : data.type === 'words' ? data : { type: 'sentences', items: data.items.map(s => ({ key: formKey(), text: s.text, sub: s.sub ?? '', meaning: loc3(s.meaning) })) } }
}

const fullSentence = (s: { text: string, meaning: Loc3 }) => s.text.trim().includes(' ') && s.text.trim().length > 2 && !!s.meaning.uz.trim()
/** An exercise in one line, for its card. */
export function activityLine(a: Activity): string {
  if (a.type === 'sentences') return a.items.map(s => s.text).join('; ')
  if (a.type === 'words') return a.games.map(g => GAME_NAMES[g]).join(', ')
  const numbers = a.tables?.length ? `tables of ${a.tables.join(', ')}` : a.dens?.length ? `parts of ${a.dens.join(', ')}` : `up to ${a.max ?? 20}`
  return `Numbers ${numbers}. ${a.games.map(g => GAME_NAMES[g]).join(', ')}`
}
export const activityName = (a: { type: Activity['type'], skill?: MathsSkill }) => (a.type === 'maths' ? SKILL_NAMES[a.skill!] : a.type === 'words' ? 'Word games' : 'Sentences')
/** What an exercise needs before it can be saved, or null. */
export function activityGap(a: ActivityForm): string | null {
  if (a.type === 'sentences') return a.items.length && a.items.every(fullSentence) ? null : 'Each sentence needs two words or more, with a space between them, and its meaning in Uzbek.'
  if (!a.games.length) return 'Choose at least one game.'
  if (a.type === 'words') return a.words.length >= 2 ? null : 'Pick at least two words.'
  if (['multiply', 'divide'].includes(a.skill) && !a.tables.length) return 'Choose at least one table.'
  if (a.skill === 'fractions' && !a.dens.length) return 'Choose at least one kind of fraction.'
  return null
}
export function activityOut(a: ActivityForm): Activity {
  if (a.type === 'sentences') return { type: 'sentences', items: a.items.map(s => ({ text: s.text.trim().replace(/\s+/g, ' '), ...(s.sub.trim() ? { sub: s.sub.trim() } : {}), meaning: locOut(s.meaning) })) }
  if (a.type === 'words') return { type: 'words', words: [...a.words], games: [...a.games], ...(a.sortBy ? { sortBy: a.sortBy } : {}) }
  return { type: 'maths', skill: a.skill, games: [...a.games], ...(['multiply', 'divide'].includes(a.skill) ? { tables: [...a.tables] } : a.skill === 'fractions' ? { dens: [...a.dens] } : { max: a.max }) }
}
