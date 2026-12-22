/** How the admin names subjects, games and groups of words. */
export const SUBJECT_NAMES: Record<CourseSubject, string> = { maths: 'Maths', en: 'English', de: 'German', zh: 'Chinese', exam: 'Exam prep' }
export const SUBJECT_ITEMS = COURSE_SUBJECTS.map(value => ({ value, label: SUBJECT_NAMES[value] }))
export const GAME_NAMES: Record<GameKind, string> = { build: 'Build', catch: 'Catch', sort: 'Sort', place: 'Place on the line', balance: 'Balance', pairs: 'Pairs' }
export const GAME_ICONS: Record<GameKind, string> = { build: 'i-lucide-blocks', catch: 'i-lucide-arrow-down-to-dot', sort: 'i-lucide-shopping-basket', place: 'i-lucide-map-pin', balance: 'i-lucide-scale', pairs: 'i-lucide-puzzle' }
export const STEP_ICONS: Record<StepIcon, string> = { ...GAME_ICONS, mix: 'i-lucide-trophy', words: 'i-lucide-languages', talk: 'i-lucide-message-circle', topic: 'i-lucide-book-open', test: 'i-lucide-clipboard-check' }

/** What a word is about, as the admin reads it. */
export const GROUP_NAMES: Record<string, string> = { animals: 'Animals', food: 'Food', family: 'Family and home', school: 'School', nature: 'Nature', transport: 'Transport', body: 'Body', clothes: 'Clothes', colours: 'Colours', numbers: 'Numbers', people: 'People', actions: 'Actions', time: 'Time and weather', sport: 'Sport and games', other: 'Other' }
