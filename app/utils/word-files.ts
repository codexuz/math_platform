/** A course's vocabulary saved as a file and read from one, in the browser. */
export interface CourseWords { title: string, slug: string, lessons: WordLesson[], sample: WordRow[] }
export const WORD_FILE_NAMES: Record<WordFile, string> = { xlsx: 'Excel (.xlsx)', csv: 'CSV', txt: 'Text', json: 'JSON' }

function download(blob: Blob, name: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000)
}

export async function saveWordFile(as: WordFile, name: string, title: string, lessons: WordLesson[], lang: TaughtLang) {
  const file = `${name}.${as}`
  if (as === 'txt') return download(new Blob([wordLines(lessons, lang)], { type: 'text/plain' }), file)
  if (as === 'json') return download(new Blob([wordJson(title, lessons)], { type: 'application/json' }), file)
  const table = wordTable(lessons, lang)
  if (as === 'csv') return download(new Blob([wordCsv(table)], { type: 'text/csv' }), file)
  const { default: writeXlsx } = await import('write-excel-file/universal-single-thread')
  const rows = table.map((r, i) => r.map(value => (value ? { value, type: String, ...(i ? {} : { fontWeight: 'bold' as const }) } : null)))
  download(await writeXlsx(rows, { columns: table[0]!.map((_, i) => ({ width: i ? 22 : 30 })), stickyRowsCount: 1 }).toBlob(), file)
}

/** A text file as text: Excel saves "CSV" in the Windows alphabet, not UTF-8. */
export async function textOf(file: File) {
  const bytes = await file.arrayBuffer()
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return new TextDecoder('windows-1251').decode(bytes)
  }
}
/** The cells of an Excel file's first sheet. */
export async function sheetOf(file: File) {
  const { readSheet } = await import('read-excel-file/browser')
  return (await readSheet(file)).map(r => r.map(c => (c === null ? '' : String(c).replace(/\s+/g, ' '))))
}
export const readWordFile = async (file: File, lang: TaughtLang): Promise<FileRow[]> =>
  /\.xlsx$/i.test(file.name) ? rowsOfCells(await sheetOf(file), lang) : rowsOfFile(file.name, await textOf(file), lang)
