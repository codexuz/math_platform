/** The lesson editor's working copies of blocks: every text in three languages, times as "m:ss". */
export type Lang3 = 'uz' | 'ru' | 'en'
export interface Loc3 { uz: string, ru: string, en: string }
export interface QuestionBrief { id: number, status: string, stem: string | null }
export interface MarkerForm { key: number, at: string, label: string, questionId: number | null }
export interface VideoForm { kind: 'video', source: VideoSource, mediaId: number | null, videoId: string | null, link: string, durationSec: number | null, posterUrl: string | null, title: Loc3, markers: MarkerForm[] }
export interface TextForm { kind: 'text', body: Loc3 }
export interface FileForm { kind: 'file', mediaId: number | null, title: Loc3 }
export interface ExerciseForm { kind: 'exercise', questionIds: number[], title: Loc3 }
export type BlockForm = VideoForm | TextForm | FileForm | ExerciseForm
export interface BlockItem { key: number, id?: number, data: BlockForm }

export const loc3 = (v: unknown): Loc3 => {
  const o = (v ?? {}) as Partial<Loc3>
  return { uz: o.uz ?? '', ru: o.ru ?? '', en: o.en ?? '' }
}
/** A three-language text for the API: Russian and English left out when empty. */
export const locOut = (l: Loc3) => ({ uz: l.uz.trim(), ru: l.ru.trim() || undefined, en: l.en.trim() || undefined })
/** As locOut, or null when there is no Uzbek text. */
export const locOpt = (l: Loc3) => (l.uz.trim() ? locOut(l) : null)

let keys = 0
export const formKey = () => ++keys
/**
 * Start the keys again from 1 before building a whole form, so the server and the browser number
 * its blocks alike (the keys end up in element ids).
 */
export const resetFormKeys = () => { keys = 0 }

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
    case 'exercise': return { kind: 'exercise', questionIds: [...data.questionIds], title: loc3(data.title) }
  }
}

export function emptyBlock(kind: BlockKind): BlockForm {
  switch (kind) {
    case 'video': return { kind, source: 'upload', mediaId: null, videoId: null, link: '', durationSec: null, posterUrl: null, title: loc3(null), markers: [] }
    case 'text': return { kind, body: loc3(null) }
    case 'file': return { kind, mediaId: null, title: loc3(null) }
    case 'exercise': return { kind, questionIds: [], title: loc3(null) }
  }
}

/** The form as the API takes it, or an error to show for this block. */
export function blockOut(b: BlockForm): { data: Record<string, unknown> } | { error: string } {
  switch (b.kind) {
    case 'video': {
      if (b.source === 'upload' && !b.mediaId) return { error: 'a video has no upload yet' }
      if (b.source !== 'upload' && !b.videoId) return { error: 'a video has no YouTube or Vimeo link' }
      const bad = b.markers.find(m => parseClock(m.at) === null || !m.label.trim())
      if (bad) return { error: `the marker “${bad.label || bad.at}” needs a time (m:ss) and a label` }
      return { data: {
        kind: 'video',
        source: b.source,
        mediaId: b.source === 'upload' ? b.mediaId : null,
        videoId: b.source === 'upload' ? null : b.videoId,
        durationSec: b.durationSec,
        posterUrl: b.posterUrl,
        title: locOpt(b.title),
        markers: b.markers.map(m => ({ at: parseClock(m.at) ?? 0, label: m.label.trim(), questionId: m.questionId }))
      } }
    }
    case 'text':
      if (!b.body.uz.trim()) return { error: 'a text block is empty in Uzbek' }
      return { data: { kind: 'text', body: locOut(b.body) } }
    case 'file':
      if (!b.mediaId) return { error: 'a file block has no file yet' }
      return { data: { kind: 'file', mediaId: b.mediaId, title: locOpt(b.title) } }
    case 'exercise':
      if (!b.questionIds.length) return { error: 'an exercise has no questions' }
      return { data: { kind: 'exercise', questionIds: b.questionIds, title: locOpt(b.title) } }
  }
}
