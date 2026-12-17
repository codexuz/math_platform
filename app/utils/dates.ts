/**
 * Short dates and weekdays with our own names, so the server and every browser print the same
 * text (Intl data for Uzbek differs between Node and browsers and breaks hydration).
 */
const MONTHS: Record<string, string[]> = {
  uz: ['yan', 'fev', 'mar', 'apr', 'may', 'iyun', 'iyul', 'avg', 'sen', 'okt', 'noy', 'dek'],
  ru: ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
}
const WEEKDAYS: Record<string, string[]> = {
  uz: ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'],
  ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
}
/** A Date for an ISO day or timestamp, read in Tashkent time. */
const tz = (v: string) => new Date((v.length === 10 ? Date.parse(`${v}T12:00:00Z`) : Date.parse(v)) + 5 * 3600_000)

export function shortDate(v: string, lang: string) {
  const d = tz(v)
  return `${d.getUTCDate()} ${(MONTHS[lang] ?? MONTHS.en!)[d.getUTCMonth()]}`
}
export function weekday(v: string, lang: string) {
  return (WEEKDAYS[lang] ?? WEEKDAYS.en!)[tz(v).getUTCDay()]!
}
