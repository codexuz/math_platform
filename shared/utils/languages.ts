/**
 * The languages a course can teach. A course of a language has its code as its subject; words keep
 * their form in every language under the same codes. To teach another language, add a line here.
 * Pure data without imports: the site, the server and the app all read it.
 */
export interface Language {
  /** Its name in English, for the admin and for AI. */
  name: string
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
  en: { name: 'English', flag: '🇬🇧' },
  de: { name: 'German', flag: '🇩🇪', articles: ['der', 'die', 'das'], letters: 'äöüß' },
  zh: { name: 'Chinese', flag: '🇨🇳', reading: 'Pinyin', joined: true },
  ru: { name: 'Russian', flag: '🇷🇺' },
  uz: { name: 'Uzbek', flag: '🇺🇿' },
  ar: { name: 'Arabic', flag: '🇸🇦', reading: 'Reading', rtl: true },
  fr: { name: 'French', flag: '🇫🇷', articles: ['le', 'la', 'l’', 'les'], letters: 'àâçéèêëîïôùûœ' },
  es: { name: 'Spanish', flag: '🇪🇸', articles: ['el', 'la', 'los', 'las'], letters: 'áéíóúüñ¿' },
  it: { name: 'Italian', flag: '🇮🇹', articles: ['il', 'lo', 'la', 'l’', 'i', 'gli', 'le'], letters: 'àèéìòù' },
  tr: { name: 'Turkish', flag: '🇹🇷', letters: 'çğıöşü' },
  ko: { name: 'Korean', flag: '🇰🇷', reading: 'Romanisation' },
  ja: { name: 'Japanese', flag: '🇯🇵', reading: 'Kana', joined: true },
  pt: { name: 'Portuguese', flag: '🇵🇹', articles: ['o', 'a', 'os', 'as'], letters: 'ãõáâàçéêíóôú' },
  fa: { name: 'Persian', flag: '🇮🇷', reading: 'Reading', rtl: true },
  tg: { name: 'Tajik', flag: '🇹🇯', letters: 'ғӣқӯҳҷ' },
  kk: { name: 'Kazakh', flag: '🇰🇿', letters: 'әғқңөұүһі' },
  ky: { name: 'Kyrgyz', flag: '🇰🇬', letters: 'ңөү' },
  tk: { name: 'Turkmen', flag: '🇹🇲', letters: 'çäňöşüýž' },
  kaa: { name: 'Karakalpak', flag: '🇺🇿', letters: 'áǵıńóú' },
  az: { name: 'Azerbaijani', flag: '🇦🇿', letters: 'çəğıöşü' },
  hi: { name: 'Hindi', flag: '🇮🇳', reading: 'Romanisation' },
  ur: { name: 'Urdu', flag: '🇵🇰', reading: 'Reading', rtl: true },
  bn: { name: 'Bengali', flag: '🇧🇩', reading: 'Romanisation' },
  id: { name: 'Indonesian', flag: '🇮🇩' },
  ms: { name: 'Malay', flag: '🇲🇾' },
  vi: { name: 'Vietnamese', flag: '🇻🇳' },
  th: { name: 'Thai', flag: '🇹🇭', reading: 'Romanisation', joined: true },
  he: { name: 'Hebrew', flag: '🇮🇱', reading: 'Reading', rtl: true },
  pl: { name: 'Polish', flag: '🇵🇱', letters: 'ąćęłńóśźż' },
  uk: { name: 'Ukrainian', flag: '🇺🇦', letters: 'ґєії' },
  be: { name: 'Belarusian', flag: '🇧🇾', letters: 'іў' },
  cs: { name: 'Czech', flag: '🇨🇿', letters: 'áčďéěíňóřšťúůýž' },
  sk: { name: 'Slovak', flag: '🇸🇰', letters: 'áäčďéíľňóôšťúýž' },
  bg: { name: 'Bulgarian', flag: '🇧🇬' },
  sr: { name: 'Serbian', flag: '🇷🇸', letters: 'ђјљњћџ' },
  hr: { name: 'Croatian', flag: '🇭🇷', letters: 'čćđšž' },
  ro: { name: 'Romanian', flag: '🇷🇴', letters: 'ăâîșț' },
  hu: { name: 'Hungarian', flag: '🇭🇺', letters: 'áéíóöőúüű' },
  el: { name: 'Greek', flag: '🇬🇷', reading: 'Romanisation' },
  nl: { name: 'Dutch', flag: '🇳🇱', articles: ['de', 'het'] },
  sv: { name: 'Swedish', flag: '🇸🇪', articles: ['en', 'ett'], letters: 'åäö' },
  no: { name: 'Norwegian', flag: '🇳🇴', articles: ['en', 'ei', 'et'], letters: 'æøå' },
  da: { name: 'Danish', flag: '🇩🇰', articles: ['en', 'et'], letters: 'æøå' },
  fi: { name: 'Finnish', flag: '🇫🇮', letters: 'äö' },
  et: { name: 'Estonian', flag: '🇪🇪', letters: 'äõöü' },
  lv: { name: 'Latvian', flag: '🇱🇻', letters: 'āčēģīķļņšūž' },
  lt: { name: 'Lithuanian', flag: '🇱🇹', letters: 'ąčęėįšųūž' },
  ka: { name: 'Georgian', flag: '🇬🇪', reading: 'Romanisation' },
  hy: { name: 'Armenian', flag: '🇦🇲', reading: 'Romanisation' },
  mn: { name: 'Mongolian', flag: '🇲🇳', letters: 'өү' },
  sw: { name: 'Swahili', flag: '🇰🇪' },
  la: { name: 'Latin', flag: '🏛️' }
}
/** A language's code. Any text that is not one is not taught. */
export type TaughtLang = string
export const isTaughtLang = (s: string | null | undefined): s is TaughtLang => !!s && Object.hasOwn(LANGUAGES, s)
export const languageOf = (code: string): Language => LANGUAGES[code] ?? { name: code, flag: '🌐' }

/**
 * What a course teaches: a language's code; `maths`, which has number practice; or
 * `general`, any other school subject, which goes by the course's own name and picture.
 */
export type CourseSubject = string
export const PLAIN_SUBJECTS = ['maths', 'general'] as const
export const isSubject = (s: string): s is CourseSubject => (PLAIN_SUBJECTS as readonly string[]).includes(s) || isTaughtLang(s)
/** The picture of a course: its own, or the usual one of its subject. */
export const courseEmoji = (c: { subject: CourseSubject, emoji?: string | null }) => c.emoji || ({ maths: '🧮', general: '📘' }[c.subject] ?? languageOf(c.subject).flag)
