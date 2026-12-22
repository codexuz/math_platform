/** The lesson page's working copies of blocks: every text in three languages, times as "m:ss". */
export type Lang3 = 'uz' | 'ru' | 'en'
export interface Loc3 { uz: string, ru: string, en: string }
export interface MarkerForm { key: number, at: string, label: string, questionId: number | null }
export interface VideoForm { kind: 'video', source: VideoSource, mediaId: number | null, videoId: string | null, link: string, durationSec: number | null, posterUrl: string | null, title: Loc3, markers: MarkerForm[] }
export interface TextForm { kind: 'text', body: Loc3 }
export interface FileForm { kind: 'file', mediaId: number | null, title: Loc3 }
export interface ImageForm { kind: 'image', url: string, caption: Loc3 }
export interface AudioForm { kind: 'audio', url: string, title: Loc3, transcript: string }
export interface WordsForm { kind: 'words', words: string[] }
export interface EmbedForm { kind: 'embed', url: string, title: Loc3 }
export type BlockForm = VideoForm | TextForm | FileForm | ImageForm | AudioForm | WordsForm | EmbedForm

/** What can be added to a lecture, as the menu offers it. */
export const BLOCK_MENU: { kind: BlockKind, name: string, icon: string, about: string }[] = [
  { kind: 'text', name: 'Text', icon: 'i-lucide-text', about: 'With formulas and pictures' },
  { kind: 'image', name: 'Picture', icon: 'i-lucide-image', about: 'One large picture with a caption' },
  { kind: 'video', name: 'Video', icon: 'i-lucide-video', about: 'An upload, or a YouTube or Vimeo link' },
  { kind: 'audio', name: 'Recording', icon: 'i-lucide-headphones', about: 'Something to listen to, with its text' },
  { kind: 'words', name: 'Words', icon: 'i-lucide-languages', about: 'Cards with a picture and sound' },
  { kind: 'file', name: 'File', icon: 'i-lucide-paperclip', about: 'A PDF or document to download' },
  { kind: 'embed', name: 'Page from a link', icon: 'i-lucide-app-window', about: 'Wordwall, GeoGebra or another activity' }
]
export const blockLook = (kind: BlockKind) => BLOCK_MENU.find(b => b.kind === kind)!

/** The language chips of a text: which of its languages are written. */
export const langChips = (l: Loc3) => ([['uz', 'Uzbek'], ['ru', 'Russian'], ['en', 'English']] as const).map(([value, name]) => ({ value, name, filled: !!l[value].trim() }))

export const loc3 = (v: unknown): Loc3 => {
  const o = (v ?? {}) as Partial<Loc3>
  return { uz: o.uz ?? '', ru: o.ru ?? '', en: o.en ?? '' }
}
/** A three-language text for the API: Russian and English left out when empty. */
export const locOut = (l: Loc3) => ({ uz: l.uz.trim(), ru: l.ru.trim() || undefined, en: l.en.trim() || undefined })
/** As locOut, or null when there is no Uzbek text. */
export const locOpt = (l: Loc3) => (l.uz.trim() ? locOut(l) : null)

/** A question's text on one line, for lists; pictures left out. */
export const oneLine = (s: string | null | undefined) => (s ?? '…').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\{\{\d+\}\}/g, '___').replace(/\s+/g, ' ').trim()

let keys = 0
export const formKey = () => ++keys
/** A stored block as an editor form. */
export function blockForm(data: BlockData): BlockForm {
  switch (data.kind) {
    case 'video':
      return {
        kind: 'video',
        source: data.source,
        mediaId: data.mediaId ?? null,
        videoId: data.videoId ?? null,
        link: data.videoId ? (data.source === 'vimeo' ? `https://vimeo.com/${data.videoId}` : `https://youtu.be/${data.videoId}`) : '',
        durationSec: data.durationSec ?? null,
        posterUrl: data.posterUrl ?? null,
        title: loc3(data.title),
        markers: data.markers.map(m => ({ key: formKey(), at: clock(m.at), label: m.label, questionId: m.questionId ?? null }))
      }
    case 'text': return { kind: 'text', body: loc3(data.body) }
    case 'file': return { kind: 'file', mediaId: data.mediaId, title: loc3(data.title) }
    case 'image': return { kind: 'image', url: data.url, caption: loc3(data.caption) }
    case 'audio': return { kind: 'audio', url: data.url, title: loc3(data.title), transcript: data.transcript ?? '' }
    case 'words': return { kind: 'words', words: [...data.words] }
    case 'embed': return { kind: 'embed', url: data.url, title: loc3(data.title) }
  }
}

export function emptyBlock(kind: BlockKind): BlockForm {
  switch (kind) {
    case 'video': return { kind, source: 'upload', mediaId: null, videoId: null, link: '', durationSec: null, posterUrl: null, title: loc3(null), markers: [] }
    case 'text': return { kind, body: loc3(null) }
    case 'file': return { kind, mediaId: null, title: loc3(null) }
    case 'image': return { kind, url: '', caption: loc3(null) }
    case 'audio': return { kind, url: '', title: loc3(null), transcript: '' }
    case 'words': return { kind, words: [] }
    case 'embed': return { kind, url: '', title: loc3(null) }
  }
}

/** The form as the API takes it, or an error to show for this block. */
export function blockOut(b: BlockForm): { data: BlockData } | { error: string } {
  switch (b.kind) {
    case 'video': {
      if (b.source === 'upload' && !b.mediaId) return { error: 'Upload a video first.' }
      if (b.source !== 'upload' && !b.videoId) return { error: 'Paste a YouTube or Vimeo link first.' }
      const bad = b.markers.find(m => parseClock(m.at) === null || !m.label.trim())
      if (bad) return { error: `The marker “${bad.label || bad.at}” needs a time (m:ss) and a label.` }
      return { data: {
        kind: 'video',
        source: b.source,
        mediaId: b.source === 'upload' ? b.mediaId : null,
        videoId: b.source === 'upload' ? null : b.videoId,
        durationSec: b.durationSec,
        posterUrl: b.posterUrl,
        title: locOpt(b.title) as Localized | null,
        markers: b.markers.map(m => ({ at: parseClock(m.at) ?? 0, label: m.label.trim(), questionId: m.questionId }))
      } }
    }
    case 'text':
      if (!b.body.uz.trim()) return { error: 'Write the Uzbek text first.' }
      return { data: { kind: 'text', body: locOut(b.body) } }
    case 'file':
      if (!b.mediaId) return { error: 'Choose a file first.' }
      return { data: { kind: 'file', mediaId: b.mediaId, title: locOpt(b.title) } }
    case 'image':
      if (!b.url) return { error: 'Choose a picture first.' }
      return { data: { kind: 'image', url: b.url, caption: locOpt(b.caption) } }
    case 'audio':
      if (!b.url) return { error: 'Choose a recording first.' }
      return { data: { kind: 'audio', url: b.url, title: locOpt(b.title), transcript: b.transcript.trim() || null } }
    case 'words':
      if (!b.words.length) return { error: 'Pick at least one word.' }
      return { data: { kind: 'words', words: [...b.words] } }
    case 'embed':
      if (!frameUrl(b.url)) return { error: 'Paste a link that starts with https://' }
      return { data: { kind: 'embed', url: frameUrl(b.url)!, title: locOpt(b.title) } }
  }
}
