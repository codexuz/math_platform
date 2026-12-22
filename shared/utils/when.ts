/** Days and times as learners read them, always by the clock in Tashkent (UTC+5, no summer time). */
const MONTHS: Record<string, string[]> = {
  uz: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'],
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
}
/** "5-yanvar, 18:00", "5 января, 18:00", "5 January, 18:00". */
export function whenText(iso: string, lang: string): string {
  const d = new Date(new Date(iso).getTime() + 5 * 3600_000)
  const month = (MONTHS[lang] ?? MONTHS.uz!)[d.getUTCMonth()]!
  const time = d.toISOString().slice(11, 16)
  return `${d.getUTCDate()}${lang === 'uz' ? '-' : ' '}${month}, ${time}`
}
