/** How the admin names subjects, games and groups of words. */
export const subjectLabel = (subject: CourseSubject) => ({ maths: 'Maths', exam: 'Exam prep', general: 'School subject' }[subject] ?? languageOf(subject).name)
/** The languages a course can teach, by name; the most taught here come first. */
const FIRST = ['en', 'ru', 'de', 'zh', 'ko', 'ar', 'tr', 'fr', 'uz']
export const LANGUAGE_ITEMS = Object.entries(LANGUAGES).map(([value, l]) => ({ value, label: l.name, flag: l.flag }))
  .sort((a, b) => ((FIRST.indexOf(a.value) + 1) || 99) - ((FIRST.indexOf(b.value) + 1) || 99) || a.label.localeCompare(b.label))
export const GAME_NAMES: Record<GameKind, string> = { build: 'Build', catch: 'Catch', sort: 'Sort', place: 'Place on the line', balance: 'Balance', pairs: 'Pairs' }
export const GAME_ICONS: Record<GameKind, string> = { build: 'i-lucide-blocks', catch: 'i-lucide-arrow-down-to-dot', sort: 'i-lucide-shopping-basket', place: 'i-lucide-map-pin', balance: 'i-lucide-scale', pairs: 'i-lucide-puzzle' }
export const STEP_ICONS: Record<StepIcon, string> = { ...GAME_ICONS, mix: 'i-lucide-trophy', words: 'i-lucide-languages', talk: 'i-lucide-message-circle', topic: 'i-lucide-book-open', test: 'i-lucide-clipboard-check', quiz: FORM_ICONS.quiz, reading: FORM_ICONS.reading, listening: FORM_ICONS.listening }

/** What a word is about, as the admin reads it. */
export const GROUP_NAMES: Record<string, string> = { animals: 'Animals', food: 'Food', family: 'Family and home', school: 'School', nature: 'Nature', transport: 'Transport', body: 'Body', clothes: 'Clothes', colours: 'Colours', numbers: 'Numbers', people: 'People', actions: 'Actions', time: 'Time and weather', sport: 'Sport and games', other: 'Other' }
export const PART_NAMES: Record<WordPart, string> = { noun: 'Noun', verb: 'Verb', adjective: 'Adjective', adverb: 'Adverb', number: 'Number', phrase: 'Phrase', other: 'Other' }
