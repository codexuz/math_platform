/**
 * The three pages that greet a newcomer before signing in, on the website and in the app. Each has a
 * small round of the real games: find the missing number, tap the picture of a word, open the chest.
 */
export const WELCOME = ['sum', 'word', 'chest'] as const
export type WelcomeKey = typeof WELCOME[number]

/** 5 + ? = 8, shown as eight places with five blocks in them. */
export const WELCOME_SUM = { have: 5, all: 8, picks: [2, 3, 4], answer: 3 }

/** A word in a language the reader is likely to be learning. */
export const welcomeWord = (locale: string) => ({ word: locale === 'en' ? 'die Katze' : 'cat', picks: ['🐶', '🐱', '🐟'], answer: '🐱' })
