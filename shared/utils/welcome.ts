/**
 * The three pages that greet a newcomer before signing in, on the website and in the app. Each has a
 * small round of the real exercises: find the missing number, choose what a word means, open the chest.
 */
export const WELCOME = ['sum', 'word', 'chest'] as const
export type WelcomeKey = typeof WELCOME[number]

/** 5 + ? = 8, shown as eight places with five blocks in them. */
export const WELCOME_SUM = { have: 5, all: 8, picks: [2, 3, 4], answer: 3 }

/** A word in a language the reader is likely to be learning, with three meanings in their own. */
export function welcomeWord(locale: string) {
  if (locale === 'en') return { word: 'die Katze', lang: 'de', picks: ['the dog', 'the cat', 'the fish'], answer: 'the cat' }
  return locale === 'ru' ? { word: 'cat', lang: 'en', picks: ['собака', 'кошка', 'рыба'], answer: 'кошка' } : { word: 'cat', lang: 'en', picks: ['it', 'mushuk', 'baliq'], answer: 'mushuk' }
}
