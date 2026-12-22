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
  /** Letters change shape or stack when they stand together, so words are not built from single letters. */
  whole?: true
}
export const LANGUAGES: Record<string, Language> = {
  en: { name: 'English', flag: '🇬🇧' },
  de: { name: 'German', flag: '🇩🇪', articles: ['der', 'die', 'das'] },
  zh: { name: 'Chinese', flag: '🇨🇳', reading: 'Pinyin', joined: true },
  ru: { name: 'Russian', flag: '🇷🇺' },
  uz: { name: 'Uzbek', flag: '🇺🇿' },
  ar: { name: 'Arabic', flag: '🇸🇦', reading: 'Reading', rtl: true, whole: true },
  fr: { name: 'French', flag: '🇫🇷', articles: ['le', 'la', 'l’', 'les'] },
  es: { name: 'Spanish', flag: '🇪🇸', articles: ['el', 'la', 'los', 'las'] },
  it: { name: 'Italian', flag: '🇮🇹', articles: ['il', 'lo', 'la', 'l’', 'i', 'gli', 'le'] },
  tr: { name: 'Turkish', flag: '🇹🇷' },
  ko: { name: 'Korean', flag: '🇰🇷', reading: 'Romanisation' },
  ja: { name: 'Japanese', flag: '🇯🇵', reading: 'Kana', joined: true },
  pt: { name: 'Portuguese', flag: '🇵🇹', articles: ['o', 'a', 'os', 'as'] },
  fa: { name: 'Persian', flag: '🇮🇷', reading: 'Reading', rtl: true, whole: true },
  tg: { name: 'Tajik', flag: '🇹🇯' },
  kk: { name: 'Kazakh', flag: '🇰🇿' },
  ky: { name: 'Kyrgyz', flag: '🇰🇬' },
  tk: { name: 'Turkmen', flag: '🇹🇲' },
  kaa: { name: 'Karakalpak', flag: '🇺🇿' },
  az: { name: 'Azerbaijani', flag: '🇦🇿' },
  hi: { name: 'Hindi', flag: '🇮🇳', reading: 'Romanisation', whole: true },
  ur: { name: 'Urdu', flag: '🇵🇰', reading: 'Reading', rtl: true, whole: true },
  bn: { name: 'Bengali', flag: '🇧🇩', reading: 'Romanisation', whole: true },
  id: { name: 'Indonesian', flag: '🇮🇩' },
  ms: { name: 'Malay', flag: '🇲🇾' },
  vi: { name: 'Vietnamese', flag: '🇻🇳' },
  th: { name: 'Thai', flag: '🇹🇭', reading: 'Romanisation', joined: true, whole: true },
  he: { name: 'Hebrew', flag: '🇮🇱', reading: 'Reading', rtl: true, whole: true },
  pl: { name: 'Polish', flag: '🇵🇱' },
  uk: { name: 'Ukrainian', flag: '🇺🇦' },
  be: { name: 'Belarusian', flag: '🇧🇾' },
  cs: { name: 'Czech', flag: '🇨🇿' },
  sk: { name: 'Slovak', flag: '🇸🇰' },
  bg: { name: 'Bulgarian', flag: '🇧🇬' },
  sr: { name: 'Serbian', flag: '🇷🇸' },
  hr: { name: 'Croatian', flag: '🇭🇷' },
  ro: { name: 'Romanian', flag: '🇷🇴' },
  hu: { name: 'Hungarian', flag: '🇭🇺' },
  el: { name: 'Greek', flag: '🇬🇷', reading: 'Romanisation' },
  nl: { name: 'Dutch', flag: '🇳🇱', articles: ['de', 'het'] },
  sv: { name: 'Swedish', flag: '🇸🇪', articles: ['en', 'ett'] },
  no: { name: 'Norwegian', flag: '🇳🇴', articles: ['en', 'ei', 'et'] },
  da: { name: 'Danish', flag: '🇩🇰', articles: ['en', 'et'] },
  fi: { name: 'Finnish', flag: '🇫🇮' },
  et: { name: 'Estonian', flag: '🇪🇪' },
  lv: { name: 'Latvian', flag: '🇱🇻' },
  lt: { name: 'Lithuanian', flag: '🇱🇹' },
  ka: { name: 'Georgian', flag: '🇬🇪', reading: 'Romanisation' },
  hy: { name: 'Armenian', flag: '🇦🇲', reading: 'Romanisation' },
  mn: { name: 'Mongolian', flag: '🇲🇳' },
  sw: { name: 'Swahili', flag: '🇰🇪' },
  la: { name: 'Latin', flag: '🏛️' }
}
/** A language's code. Any text that is not one is not taught. */
export type TaughtLang = string
export const isTaughtLang = (s: string | null | undefined): s is TaughtLang => !!s && Object.hasOwn(LANGUAGES, s)
export const languageOf = (code: string): Language => LANGUAGES[code] ?? { name: code, flag: '🌐' }

/**
 * What a course teaches: a language's code; `maths`, which has number games; `exam`, preparation for
 * the entrance exams with its own sections; or `general`, any other school subject, which goes by the
 * course's own name and picture.
 */
export type CourseSubject = string
export const PLAIN_SUBJECTS = ['maths', 'exam', 'general'] as const
export const isSubject = (s: string): s is CourseSubject => (PLAIN_SUBJECTS as readonly string[]).includes(s) || isTaughtLang(s)
/** The picture of a course: its own, or the usual one of its subject. */
export const courseEmoji = (c: { subject: CourseSubject, emoji?: string | null }) => c.emoji || ({ maths: '🧮', exam: '🎓', general: '📘' }[c.subject] ?? languageOf(c.subject).flag)
