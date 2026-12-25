/** How the admin names subjects, exercises and groups of words. */
export const subjectLabel = (subject: CourseSubject) => ({ maths: 'Maths', general: 'School subject' }[subject] ?? languageOf(subject).name)
/** The languages a course can teach, by name; the most taught here come first. */
const FIRST = ['en', 'ru', 'de', 'zh', 'ko', 'ar', 'tr', 'fr', 'uz']
export const LANGUAGE_ITEMS = Object.entries(LANGUAGES).map(([value, l]) => ({ value, label: l.name, flag: l.flag }))
  .sort((a, b) => ((FIRST.indexOf(a.value) + 1) || 99) - ((FIRST.indexOf(b.value) + 1) || 99) || a.label.localeCompare(b.label))
export const GAME_NAMES: Record<GameKind, string> = { choose: 'Choose', truefalse: 'True or false', pairs: 'Match', listen: 'Listen', select: 'Mark all', sort: 'Classify', gap: 'Fill the gap', order: 'Put in order', write: 'Write' }
export const GAME_ICONS: Record<GameKind, string> = { choose: 'i-lucide-circle-dot', truefalse: 'i-lucide-circle-check', pairs: 'i-lucide-arrow-left-right', listen: 'i-lucide-headphones', select: 'i-lucide-list-checks', sort: 'i-lucide-table-2', gap: 'i-lucide-text-cursor-input', order: 'i-lucide-arrow-down-1-0', write: 'i-lucide-pencil-line' }
export const SKILL_ICONS: Record<MathsSkill, string> = { numbers: 'i-lucide-hash', add: 'i-lucide-plus', subtract: 'i-lucide-minus', multiply: 'i-lucide-x', divide: 'i-lucide-divide', fractions: 'i-lucide-chart-pie' }
export const STEP_ICONS: Record<StepIcon, string> = { ...SKILL_ICONS, pairs: GAME_ICONS.pairs, sort: GAME_ICONS.sort, mix: 'i-lucide-trophy', words: 'i-lucide-languages', talk: 'i-lucide-message-circle', topic: 'i-lucide-book-open', test: 'i-lucide-clipboard-check', quiz: FORM_ICONS.quiz, reading: FORM_ICONS.reading, listening: FORM_ICONS.listening }

/** What a word is about, as the admin reads it. */
export const GROUP_NAMES: Record<string, string> = { animals: 'Animals', food: 'Food', family: 'Family and home', school: 'School', nature: 'Nature', transport: 'Transport', body: 'Body', clothes: 'Clothes', colours: 'Colours', numbers: 'Numbers', people: 'People', actions: 'Actions', time: 'Time and weather', sport: 'Sport and games', other: 'Other' }
export const PART_NAMES: Record<WordPart, string> = { noun: 'Noun', verb: 'Verb', adjective: 'Adjective', adverb: 'Adverb', number: 'Number', phrase: 'Phrase', other: 'Other' }
