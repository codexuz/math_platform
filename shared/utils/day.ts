/** The calendar day in Tashkent (UTC+5, no daylight saving), as yyyy-mm-dd. */
export function tashkentDay(at: Date = new Date()): string {
  return new Date(at.getTime() + 5 * 3600_000).toISOString().slice(0, 10)
}
