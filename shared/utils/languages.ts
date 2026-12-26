/**
 * The languages a course can teach. A course of a language has its code as its subject; words keep
 * their form in every language under the same codes. To teach another language, add a line here.
 * Pure data without imports: the site, the server and the app all read it.
 */
export interface Language {
  /** Its name in English, for the admin and for AI. */
  name: string
  /** The country whose flag stands for it, as in `shared/flags.ts`. */
  flag: string
  /** Articles a noun is learnt with; they show before it, and words can be sorted by them. */
  articles?: string[]
  /** How its words are read is written next to them, under this name. */
  reading?: string
  /** Sentences are written without spaces between words. */
  joined?: true
  rtl?: true
  /** Letters that an ordinary keyboard hides: they are offered under an answer to type. */
  letters?: string
}
export const LANGUAGES: Record<string, Language> = {
  en: { name: 'English', flag: 'gb' },
  de: { name: 'German', flag: 'de', articles: ['der', 'die', 'das'], letters: 'äöüß' },
  zh: { name: 'Chinese', flag: 'cn', reading: 'Pinyin', joined: true },
  ru: { name: 'Russian', flag: 'ru' },
  uz: { name: 'Uzbek', flag: 'uz' },
  ar: { name: 'Arabic', flag: 'sa', reading: 'Reading', rtl: true },
  fr: { name: 'French', flag: 'fr', articles: ['le', 'la', 'l’', 'les'], letters: 'àâçéèêëîïôùûœ' },
  es: { name: 'Spanish', flag: 'es', articles: ['el', 'la', 'los', 'las'], letters: 'áéíóúüñ¿' },
  it: { name: 'Italian', flag: 'it', articles: ['il', 'lo', 'la', 'l’', 'i', 'gli', 'le'], letters: 'àèéìòù' },
  tr: { name: 'Turkish', flag: 'tr', letters: 'çğıöşü' },
  ko: { name: 'Korean', flag: 'kr', reading: 'Romanisation' },
  ja: { name: 'Japanese', flag: 'jp', reading: 'Kana', joined: true },
  pt: { name: 'Portuguese', flag: 'pt', articles: ['o', 'a', 'os', 'as'], letters: 'ãõáâàçéêíóôú' },
  fa: { name: 'Persian', flag: 'ir', reading: 'Reading', rtl: true },
  tg: { name: 'Tajik', flag: 'tj', letters: 'ғӣқӯҳҷ' },
  kk: { name: 'Kazakh', flag: 'kz', letters: 'әғқңөұүһі' },
  ky: { name: 'Kyrgyz', flag: 'kg', letters: 'ңөү' },
  tk: { name: 'Turkmen', flag: 'tm', letters: 'çäňöşüýž' },
  kaa: { name: 'Karakalpak', flag: 'uz', letters: 'áǵıńóú' },
  az: { name: 'Azerbaijani', flag: 'az', letters: 'çəğıöşü' },
  hi: { name: 'Hindi', flag: 'in', reading: 'Romanisation' },
  ur: { name: 'Urdu', flag: 'pk', reading: 'Reading', rtl: true },
  bn: { name: 'Bengali', flag: 'bd', reading: 'Romanisation' },
  id: { name: 'Indonesian', flag: 'id' },
  ms: { name: 'Malay', flag: 'my' },
  vi: { name: 'Vietnamese', flag: 'vn' },
  th: { name: 'Thai', flag: 'th', reading: 'Romanisation', joined: true },
  he: { name: 'Hebrew', flag: 'il', reading: 'Reading', rtl: true },
  pl: { name: 'Polish', flag: 'pl', letters: 'ąćęłńóśźż' },
  uk: { name: 'Ukrainian', flag: 'ua', letters: 'ґєії' },
  be: { name: 'Belarusian', flag: 'by', letters: 'іў' },
  cs: { name: 'Czech', flag: 'cz', letters: 'áčďéěíňóřšťúůýž' },
  sk: { name: 'Slovak', flag: 'sk', letters: 'áäčďéíľňóôšťúýž' },
  bg: { name: 'Bulgarian', flag: 'bg' },
  sr: { name: 'Serbian', flag: 'rs', letters: 'ђјљњћџ' },
  hr: { name: 'Croatian', flag: 'hr', letters: 'čćđšž' },
  ro: { name: 'Romanian', flag: 'ro', letters: 'ăâîșț' },
  hu: { name: 'Hungarian', flag: 'hu', letters: 'áéíóöőúüű' },
  el: { name: 'Greek', flag: 'gr', reading: 'Romanisation' },
  nl: { name: 'Dutch', flag: 'nl', articles: ['de', 'het'] },
  sv: { name: 'Swedish', flag: 'se', articles: ['en', 'ett'], letters: 'åäö' },
  no: { name: 'Norwegian', flag: 'no', articles: ['en', 'ei', 'et'], letters: 'æøå' },
  da: { name: 'Danish', flag: 'dk', articles: ['en', 'et'], letters: 'æøå' },
  fi: { name: 'Finnish', flag: 'fi', letters: 'äö' },
  et: { name: 'Estonian', flag: 'ee', letters: 'äõöü' },
  lv: { name: 'Latvian', flag: 'lv', letters: 'āčēģīķļņšūž' },
  lt: { name: 'Lithuanian', flag: 'lt', letters: 'ąčęėįšųūž' },
  ka: { name: 'Georgian', flag: 'ge', reading: 'Romanisation' },
  hy: { name: 'Armenian', flag: 'am', reading: 'Romanisation' },
  mn: { name: 'Mongolian', flag: 'mn', letters: 'өү' },
  sw: { name: 'Swahili', flag: 'ke' },
  la: { name: 'Latin', flag: 'va' }
}
/** A language's code. Any text that is not one is not taught. */
export type TaughtLang = string
export const isTaughtLang = (s: string | null | undefined): s is TaughtLang => !!s && Object.hasOwn(LANGUAGES, s)
export const languageOf = (code: string): Language => LANGUAGES[code] ?? { name: code, flag: '' }

/**
 * What a course teaches: a language's code; `maths`, which has number practice; or
 * `general`, any other school subject, which goes by the course's own name and picture.
 */
export type CourseSubject = string
export const PLAIN_SUBJECTS = ['maths', 'general'] as const
export const isSubject = (s: string): s is CourseSubject => (PLAIN_SUBJECTS as readonly string[]).includes(s) || isTaughtLang(s)
/** Flags drawn besides the languages' own: an admin can pick one for a course, such as American English. */
export const MORE_FLAGS = ['ae', 'at', 'au', 'be', 'br', 'ca', 'ch', 'eg', 'ie', 'mx', 'us']
const FLAG_CODES = new Set([...Object.values(LANGUAGES).map(l => l.flag), ...MORE_FLAGS])
const REGIONAL_A = 0x1F1E6
const flagEmoji = (country: string) => String.fromCodePoint(...[...country].map(c => REGIONAL_A + c.charCodeAt(0) - 97))
/** The country of an emoji that is a flag we have drawn, else null. Flags are always shown drawn, as Windows has no flag emoji and phones differ. */
export function flagOf(emoji: string): string | null {
  const points = [...emoji.trim()].map(c => c.codePointAt(0)! - REGIONAL_A)
  if (points.length !== 2 || points.some(n => n < 0 || n > 25)) return null
  const country = String.fromCharCode(...points.map(n => n + 97))
  return FLAG_CODES.has(country) ? country : null
}
/** The picture of a course: its own, or the usual one of its subject. A flag is drawn where it is shown (`flagOf`). */
export const courseEmoji = (c: { subject: CourseSubject, emoji?: string | null }) =>
  c.emoji || ({ maths: '🧮', general: '📘' }[c.subject] ?? (isTaughtLang(c.subject) ? flagEmoji(languageOf(c.subject).flag) : '🌐'))
