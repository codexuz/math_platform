/**
 * Lessons: courses (a book, or a test collection) made of lessons (a chapter), each an ordered list
 * of blocks: the teacher's video, a text with formulas and pictures, a file to download, or an
 * exercise (questions from the bank, done in the practice runner). A video's markers jump to a
 * moment ("3-masala, 04:12") and can name the bank question solved there, so that question's
 * feedback can offer "watch the teacher solve it". Pure helpers, covered by tests/lessons.test.ts.
 */
import type { Localized } from './bank'

export const BLOCK_KINDS = ['video', 'text', 'file', 'exercise'] as const
export type BlockKind = typeof BLOCK_KINDS[number]
export const VIDEO_SOURCES = ['upload', 'youtube', 'vimeo'] as const
export type VideoSource = typeof VIDEO_SOURCES[number]

/** A moment in a video: where a problem's solution starts, and the bank question it solves. */
export interface VideoMarker {
  /** Seconds from the start. */
  at: number
  label: string
  questionId?: number | null
}

export interface VideoBlock {
  kind: 'video'
  source: VideoSource
  /** An upload in the media library (source "upload"). */
  mediaId?: number | null
  /** The YouTube or Vimeo video id. */
  videoId?: string | null
  durationSec?: number | null
  /** A still shown before playing (an uploaded picture). */
  posterUrl?: string | null
  title?: Localized | null
  markers: VideoMarker[]
}
export interface TextBlock { kind: 'text', body: Localized }
export interface FileBlock { kind: 'file', mediaId: number, title?: Localized | null }
export interface ExerciseBlock { kind: 'exercise', questionIds: number[], title?: Localized | null }
export type BlockData = VideoBlock | TextBlock | FileBlock | ExerciseBlock

/** A video as the player gets it: where to play from, its still, length and markers. */
export interface PlayableVideo {
  source: VideoSource
  /** An upload's address on this site. */
  url: string | null
  videoId: string | null
  posterUrl: string | null
  durationSec: number | null
  markers: { at: number, label: string, questionId: number | null }[]
}

/** The teacher solving a bank question: the lesson, the video and the moment it starts. */
export interface QuestionVideo {
  lessonId: number
  lesson: string
  at: number
  label: string
  video: PlayableVideo
}

/** XP for finishing a lesson (once). */
export const LESSON_XP = 15
/** Largest video upload: S3 takes a single upload of up to 5 GB. */
export const VIDEO_MAX_BYTES = 4 * 1024 ** 3
/** Largest file (PDF, Word, Excel, PowerPoint) upload. */
export const FILE_MAX_BYTES = 100 * 1024 ** 2
/** Questions in one exercise block. */
export const EXERCISE_MAX = 30

/** A YouTube or Vimeo address as a source and id; null when it is neither. */
export function parseVideoUrl(input: string): { source: 'youtube' | 'vimeo', videoId: string } | null {
  const s = input.trim()
  if (/^[\w-]{11}$/.test(s)) return { source: 'youtube', videoId: s }
  let u: URL
  try {
    u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`)
  } catch {
    return null
  }
  const host = u.hostname.replace(/^(www|m|music)\./, '')
  if (host === 'youtu.be') {
    const id = u.pathname.slice(1).split('/')[0] ?? ''
    return /^[\w-]{11}$/.test(id) ? { source: 'youtube', videoId: id } : null
  }
  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const v = u.searchParams.get('v')
    if (v && /^[\w-]{11}$/.test(v)) return { source: 'youtube', videoId: v }
    const m = /^\/(?:embed|shorts|live|v)\/([\w-]{11})/.exec(u.pathname)
    return m ? { source: 'youtube', videoId: m[1]! } : null
  }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const m = /\/(?:video\/)?(\d{6,12})(?:\/|$)/.exec(u.pathname)
    return m ? { source: 'vimeo', videoId: m[1]! } : null
  }
  return null
}

/** The player address for an embedded video, starting at `at` seconds. */
export function embedUrl(source: 'youtube' | 'vimeo', videoId: string, at = 0, autoplay = false): string {
  const start = Math.max(0, Math.floor(at))
  if (source === 'youtube') {
    const q = new URLSearchParams({ rel: '0', modestbranding: '1', playsinline: '1' })
    if (start) q.set('start', String(start))
    if (autoplay) q.set('autoplay', '1')
    return `https://www.youtube-nocookie.com/embed/${videoId}?${q}`
  }
  const q = new URLSearchParams({ dnt: '1' })
  if (autoplay) q.set('autoplay', '1')
  return `https://player.vimeo.com/video/${videoId}?${q}${start ? `#t=${start}s` : ''}`
}

/** Seconds as 4:05 or 1:02:03. */
export function clock(sec: number): string {
  const s = Math.max(0, Math.floor(sec))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const r = String(s % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`
}

/** "4:05", "1:02:03" or "245" as seconds; null when it is not a time. */
export function parseClock(text: string): number | null {
  const s = text.trim()
  if (/^\d+$/.test(s)) return Number(s)
  const m = /^(?:(\d+):)?([0-5]?\d):([0-5]\d)$/.exec(s)
  if (!m) return null
  return Number(m[1] ?? 0) * 3600 + Number(m[2]) * 60 + Number(m[3])
}

/** A lesson's length: the sum of its videos' durations, in seconds. */
export function lessonSeconds(blocks: { data: BlockData }[]): number {
  return Math.round(blocks.reduce((n, b) => n + (b.data.kind === 'video' ? b.data.durationSec ?? 0 : 0), 0))
}

/** Markers sorted by time, without duplicates at the same second. */
export function tidyMarkers(markers: VideoMarker[]): VideoMarker[] {
  const seen = new Set<number>()
  return [...markers]
    .map(m => ({ ...m, at: Math.max(0, Math.floor(m.at)), label: m.label.trim() }))
    .filter(m => m.label && !seen.has(m.at) && seen.add(m.at))
    .sort((a, b) => a.at - b.at)
}

/** What the student pages receive. */
/** A lesson's block as a step on the course page; `pct` is how much of a video was watched (100 when done). */
export interface LessonStep { id: number, kind: BlockKind, title: string | null, seconds: number, count: number, done: boolean, started: boolean, pct: number }
export interface LessonResume { id: number, title: string, started: boolean, course: { slug: string, title: string, pct: number } }
export interface CourseCard { id: number, slug: string, title: string, description: string | null, coverUrl: string | null, premium: boolean, lessons: number, seconds: number, done: number }
export interface CourseLessonRow { id: number, section: string | null, title: string, durationSec: number, videos: number, files: number, exercises: number, locked: boolean, draft: boolean, done: boolean, started: boolean, steps: LessonStep[] }
export interface CourseView { id: number, slug: string, title: string, description: string | null, coverUrl: string | null, premium: boolean, draft: boolean, lessons: CourseLessonRow[] }
/** A student's latest try at a lesson's exercise. */
export interface LessonExerciseTry { id: number, finished: boolean, correct: number, total: number }
export type LessonBlockView
  = | { id: number, kind: 'video', title: string | null, video: PlayableVideo }
    | { id: number, kind: 'text', body: string }
    | { id: number, kind: 'file', title: string, url: string | null, name: string, size: number, mime: string }
    | { id: number, kind: 'exercise', title: string | null, count: number, attempt?: LessonExerciseTry | null }
export interface LessonView {
  id: number
  course: { slug: string, title: string }
  section: string | null
  title: string
  summary: string | null
  number: number
  total: number
  durationSec: number
  locked: boolean
  draft: boolean
  blocks: LessonBlockView[]
  positions: Record<string, number>
  done: boolean
  prev: number | null
  next: number | null
  topic: { id: number, name: string } | null
}

/** Minutes for a duration label, at least 1 when there is any video. */
export function minutes(sec: number): number {
  return sec > 0 ? Math.max(1, Math.round(sec / 60)) : 0
}

/** A title with "3-qism", "1-dars" kept on one line (a non-breaking hyphen after a number). */
export function keepTogether(s: string): string {
  return s.replace(/(\d)-(?=\p{L})/gu, '$1\u2011')
}
