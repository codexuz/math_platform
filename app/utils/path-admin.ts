/** How the admin names subjects and games, and tells in a line what a level or a round holds. */
export const SUBJECT_NAMES: Record<CourseSubject, string> = { maths: 'Maths', en: 'English', de: 'German', zh: 'Chinese', exam: 'Exam prep' }
export const SUBJECT_ITEMS = COURSE_SUBJECTS.map(value => ({ value, label: SUBJECT_NAMES[value] }))
export const GAME_NAMES: Record<GameKind, string> = { build: 'Build', catch: 'Catch', sort: 'Sort', place: 'Place on the line', balance: 'Balance', pairs: 'Pairs' }
export const GAME_ICONS: Record<GameKind, string> = { build: 'i-lucide-blocks', catch: 'i-lucide-arrow-down-to-dot', sort: 'i-lucide-shopping-basket', place: 'i-lucide-map-pin', balance: 'i-lucide-scale', pairs: 'i-lucide-puzzle' }
export const LEVEL_ICONS: Record<LevelIcon, string> = { ...GAME_ICONS, mix: 'i-lucide-trophy', words: 'i-lucide-languages', talk: 'i-lucide-message-circle', topic: 'i-lucide-book-open' }

/** What a level practises, in a line. */
export function gameLine(spec: GameSpec | null): string {
  if (!spec) return ''
  const games = (g: GameKind[]) => g.map(k => GAME_NAMES[k]).join(', ')
  switch (spec.type) {
    case 'mix': return 'Checkpoint: rounds from this unit’s other levels'
    case 'sentences': return `${spec.items.length} ${spec.items.length === 1 ? 'sentence' : 'sentences'} to build`
    case 'words': return `${spec.words.length} words: ${games(spec.games)}`
    case 'maths': return `${SKILL_NAMES[spec.skill]}: ${games(spec.games)}`
  }
}

const face = (f: Face) => [f.emoji, f.label].filter(Boolean).join(' ')
/** A sample round in words: what is asked, what is on the screen and what is right. */
export function roundLines(r: Round): { game: string, icon: string, ask: string, shown: string[], right: string } {
  const show = r.show ? face(r.show) : ''
  switch (r.game) {
    case 'meet': return { game: 'New words', icon: 'i-lucide-ear', ask: 'See and hear the words', shown: r.cards.map(c => `${face(c)} (${c.meaning})`), right: '' }
    case 'pairs': return { game: GAME_NAMES.pairs, icon: GAME_ICONS.pairs, ask: 'Match the pairs', shown: r.left.map((l, i) => `${face(l)} = ${face(r.right.find(x => x.of === i)!)}`), right: '' }
    case 'catch': return { game: GAME_NAMES.catch, icon: GAME_ICONS.catch, ask: `Catch: ${r.vars?.n ?? show}`, shown: r.drops.map(face), right: [...new Set(r.drops.filter(d => d.ok).map(face))].join(', ') }
    case 'sort': return { game: GAME_NAMES.sort, icon: GAME_ICONS.sort, ask: r.vars?.n !== undefined ? `Sort by ${r.vars.n}` : 'Sort into the baskets', shown: r.cards.map(face), right: r.bins.map((b, i) => `${b.replace(/^cat\./, '')}: ${r.cards.filter(c => c.bin === i).map(face).join(', ')}`).join(' | ') }
    case 'place': return { game: GAME_NAMES.place, icon: GAME_ICONS.place, ask: `Where is ${r.vars?.n ?? r.label}?`, shown: [`Line from ${r.ends[0]} to ${r.ends[1]}`], right: r.label }
    case 'balance': return { game: GAME_NAMES.balance, icon: GAME_ICONS.balance, ask: `Level ${r.left}${r.right ? ` with ${r.right} and weights` : ''}`, shown: r.weights.map(String), right: `${r.leftValue - r.rightValue} more` }
    case 'build': return r.mode === 'order'
      ? { game: GAME_NAMES.build, icon: GAME_ICONS.build, ask: `Put in order: ${r.vars?.n ?? show}`, shown: r.tiles, right: r.answer.join(r.join) }
      : { game: GAME_NAMES.build, icon: GAME_ICONS.build, ask: `Fill a gap of ${r.label}`, shown: r.tiles.map(t => t.label), right: '' }
  }
}
