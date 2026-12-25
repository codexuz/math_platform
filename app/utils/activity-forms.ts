/** The course builder's working copies of a lesson's exercises, and what each still needs. */
export type ActivityForm = (Omit<MathsSpec, 'max' | 'tables' | 'dens'> & { max: number, tables: number[], dens: number[] })
  | WordsSpec
  | { type: 'sentences', items: { key: number, text: string, sub: string, meaning: Loc3 }[] }
  | { type: 'match', items: { key: number, left: Loc3, right: Loc3, emoji: string }[] }
  | { type: 'groups', groups: { key: number, name: Loc3, items: { key: number, text: Loc3 }[] }[] }
export interface ActivityItem { key: number, data: ActivityForm }

export const newSentence = () => ({ key: formKey(), text: '', sub: '', meaning: loc3(null) })
export const newPair = () => ({ key: formKey(), left: loc3(null), right: loc3(null), emoji: '' })
export const newThing = () => ({ key: formKey(), text: loc3(null) })
export const newGroup = () => ({ key: formKey(), name: loc3(null), items: [newThing(), newThing(), newThing()] })

export function emptyActivity(type: Activity['type'], skill: MathsSkill = 'add'): ActivityItem {
  const data: ActivityForm = type === 'maths'
    ? { type, skill, games: [...SKILL_GAMES[skill]], max: 20, tables: [2, 3], dens: [2, 4] }
    : type === 'words'
      ? { type, words: [], games: [...WORD_GAMES], sortBy: 'category' }
      : type === 'sentences' ? { type, items: [newSentence()] } : type === 'match' ? { type, items: [newPair(), newPair(), newPair(), newPair()] } : { type, groups: [newGroup(), newGroup()] }
  return { key: formKey(), data }
}
export function activityItem(a: Activity): ActivityItem {
  const x = JSON.parse(JSON.stringify(a)) as Activity
  const data: ActivityForm = x.type === 'maths'
    ? { ...x, max: x.max ?? 20, tables: x.tables ?? [2, 3], dens: x.dens ?? [2, 4] }
    : x.type === 'sentences'
      ? { type: x.type, items: x.items.map(s => ({ key: formKey(), text: s.text, sub: s.sub ?? '', meaning: loc3(s.meaning) })) }
      : x.type === 'match'
        ? { type: x.type, items: x.items.map(p => ({ key: formKey(), left: loc3(p.left), right: loc3(p.right), emoji: p.emoji ?? '' })) }
        : x.type === 'groups' ? { type: x.type, groups: x.groups.map(g => ({ key: formKey(), name: loc3(g.name), items: g.items.map(t => ({ key: formKey(), text: loc3(t) })) })) } : x
  return { key: formKey(), data }
}

const fullSentence = (s: { text: string, meaning: Loc3 }) => s.text.trim().includes(' ') && s.text.trim().length > 2 && !!s.meaning.uz.trim()
const has = (l: Loc3) => !!l.uz.trim()
const written = (l: Loc3) => !!(l.uz.trim() || l.ru.trim() || l.en.trim())
const uzOf = (l: Loc3) => l.uz.trim().toLowerCase()
const twice = (list: string[]) => new Set(list).size !== list.length
/** Rows left empty are not kept. */
const pairsIn = (a: Extract<ActivityForm, { type: 'match' }>) => a.items.filter(p => written(p.left) || written(p.right))
const thingsIn = (g: Extract<ActivityForm, { type: 'groups' }>['groups'][number]) => g.items.filter(t => written(t.text))
/** An exercise in one line, for its card. */
export function activityLine(a: Activity): string {
  if (a.type === 'sentences') return a.items.map(s => s.text).join('; ')
  if (a.type === 'words') return a.games.map(g => GAME_NAMES[g]).join(', ')
  if (a.type === 'match') return a.items.map(p => `${p.left.uz} – ${p.right.uz}`).join('; ')
  if (a.type === 'groups') return a.groups.map(g => `${g.name.uz}: ${g.items.map(t => t.uz).join(', ')}`).join('; ')
  const numbers = a.tables?.length ? `tables of ${a.tables.join(', ')}` : a.dens?.length ? `parts of ${a.dens.join(', ')}` : `up to ${a.max ?? 20}`
  return `Numbers ${numbers}. ${a.games.map(g => GAME_NAMES[g]).join(', ')}`
}
const ACTIVITY_NAMES = { words: 'Word practice', sentences: 'Sentences', match: 'Match pairs', groups: 'Classify' }
export const ACTIVITY_ICONS: Record<Activity['type'], string> = { maths: 'i-lucide-calculator', words: 'i-lucide-languages', sentences: 'i-lucide-message-circle', match: 'i-lucide-arrow-left-right', groups: 'i-lucide-table-2' }
export const activityName = (a: { type: Activity['type'], skill?: MathsSkill }) => (a.type === 'maths' ? SKILL_NAMES[a.skill!] : ACTIVITY_NAMES[a.type])
/** What an exercise needs before it can be saved, or null. */
export function activityGap(a: ActivityForm): string | null {
  if (a.type === 'sentences') return a.items.length && a.items.every(fullSentence) ? null : 'Each sentence needs two words or more, with a space between them, and its meaning in Uzbek.'
  if (a.type === 'match') {
    const pairs = pairsIn(a)
    if (pairs.length < 2) return 'Write at least two pairs.'
    if (!pairs.every(p => has(p.left) && has(p.right))) return 'Each pair needs both sides in Uzbek.'
    return twice(pairs.map(p => uzOf(p.left))) || twice(pairs.map(p => uzOf(p.right))) ? 'The same card is there twice. Every card needs one match only.' : null
  }
  if (a.type === 'groups') {
    if (!a.groups.every(g => has(g.name))) return 'Name each group in Uzbek.'
    if (a.groups.some(g => thingsIn(g).length < 2)) return 'Each group needs two things or more.'
    if (a.groups.some(g => thingsIn(g).some(t => !has(t.text)))) return 'Write each thing in Uzbek.'
    return twice(a.groups.flatMap(g => thingsIn(g).map(t => uzOf(t.text)))) ? 'The same thing is there twice.' : null
  }
  if (!a.games.length) return 'Choose at least one kind.'
  if (a.type === 'words') return a.words.length >= 2 ? null : 'Pick at least two words.'
  if (['multiply', 'divide'].includes(a.skill) && !a.tables.length) return 'Choose at least one table.'
  if (a.skill === 'fractions' && !a.dens.length) return 'Choose at least one kind of fraction.'
  return null
}
export function activityOut(a: ActivityForm): Activity {
  if (a.type === 'sentences') return { type: 'sentences', items: a.items.map(s => ({ text: s.text.trim().replace(/\s+/g, ' '), ...(s.sub.trim() ? { sub: s.sub.trim() } : {}), meaning: locOut(s.meaning) })) }
  if (a.type === 'match') return { type: 'match', items: pairsIn(a).map(p => ({ left: locOut(p.left), right: locOut(p.right), ...(p.emoji ? { emoji: p.emoji } : {}) })) }
  if (a.type === 'groups') return { type: 'groups', groups: a.groups.map(g => ({ name: locOut(g.name), items: thingsIn(g).map(t => locOut(t.text)) })) }
  if (a.type === 'words') return { type: 'words', words: [...a.words], games: [...a.games], ...(a.sortBy ? { sortBy: a.sortBy } : {}) }
  return { type: 'maths', skill: a.skill, games: [...a.games], ...(['multiply', 'divide'].includes(a.skill) ? { tables: [...a.tables] } : a.skill === 'fractions' ? { dens: [...a.dens] } : { max: a.max }) }
}
