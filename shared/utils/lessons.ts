/**
 * Courses: a flat list of topics (lessons), each with three parts: exercises (Mashqlar: bank
 * questions done one at a time with feedback), video lessons (Video darslar: an ordered list of
 * blocks, the teacher's videos, notes with formulas and pictures, files) and a timed test
 * (Testlar: its own questions, scored at the end, no help). Only the exercises count toward
 * progress. A video's markers jump to a moment ("3-masala, 04:12"). Pure helpers, covered by
 * tests/lessons.test.ts.
 */
import type { Localized } from './bank'
import type { Say, WordPart } from './rounds'

export const BLOCK_KINDS = ['text', 'image', 'video', 'audio', 'words', 'file', 'embed'] as const
export type BlockKind = typeof BLOCK_KINDS[number]
export const VIDEO_SOURCES = ['upload', 'youtube', 'vimeo'] as const
/** Blocks that are not videos. */
export const NOTE_KINDS: BlockKind[] = BLOCK_KINDS.filter(k => k !== 'video')
/** What a lecture has besides videos; words have a page of their own. */
export const LECTURE_KINDS: BlockKind[] = NOTE_KINDS.filter(k => k !== 'words')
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
/** An uploaded picture. */
export interface ImageBlock { kind: 'image', url: string, caption?: Localized | null }
/** An uploaded recording; its text opens under it. */
export interface AudioBlock { kind: 'audio', url: string, title?: Localized | null, transcript?: string | null }
/** The lesson's words (keys of the shared list), shown as cards with their picture, meaning and sound. */
export interface WordsBlock { kind: 'words', words: string[] }
/** A page of another site shown inside the lecture (a GeoGebra drawing, a Wordwall game). */
export interface EmbedBlock { kind: 'embed', url: string, title?: Localized | null }
export type BlockData = VideoBlock | TextBlock | FileBlock | ImageBlock | AudioBlock | WordsBlock | EmbedBlock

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

/** Largest video upload: S3 takes a single upload of up to 5 GB. */
export const VIDEO_MAX_BYTES = 4 * 1024 ** 3
/** Largest file (PDF, Word, Excel, PowerPoint) upload. */
export const FILE_MAX_BYTES = 100 * 1024 ** 2
/** Exercises (and test questions) in one topic. */
export const LESSON_PROBLEMS_MAX = 60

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

/** The address to put in a frame for a page a teacher pasted: https only, and Wordwall's and GeoGebra's in the form that can be framed. */
export function frameUrl(input: string): string | null {
  let u: URL
  try {
    u = new URL(input.trim())
  } catch {
    return null
  }
  if (u.protocol !== 'https:' || !u.hostname.includes('.')) return null
  const wordwall = /^\/(?:[a-z]{2}\/)?resource\/(\d+)/.exec(u.pathname)
  if (/(^|\.)wordwall\.net$/.test(u.hostname) && wordwall) return `https://wordwall.net/embed/resource/${wordwall[1]}`
  const geogebra = /^\/m\/(\w+)/.exec(u.pathname)
  if (/(^|\.)geogebra\.org$/.test(u.hostname) && geogebra) return `https://www.geogebra.org/material/iframe/id/${geogebra[1]}`
  return u.toString()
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
/** A student's latest try at a topic's exercises or test. */
export interface LessonTry { id: number, finished: boolean, answered: number, correct: number, total: number }
/**
 * A course on the Darslar page: "N ta mavzu" and its video lessons; `graded` topics have exercises,
 * `done` of them were solved (progress counts only these).
 */
export interface CourseCard { id: number, slug: string, title: string, description: string | null, coverUrl: string | null, premium: boolean, lessons: number, videos: number, seconds: number, graded: number, done: number }
export interface LessonResume { id: number, title: string, started: boolean, course: { slug: string, title: string, pct: number } }
/** One of a topic's videos, for the Video darslar tab. */
export interface TopicClip { blockId: number, title: string | null, seconds: number, posterUrl: string | null, watched: number }
/**
 * A topic of a course: its exercises (Mashqlar), its video lessons (Video darslar) and its timed
 * test (Testlar). A topic is done once its exercises are finished; watching videos never marks it.
 */
export interface CourseTopic {
  id: number
  /** A test is a step of its own, listed on the Testlar tab. */
  kind: 'lesson' | 'test'
  title: string
  /** The chapter (bo'lim) it sits in, if any: a run of topics with the same one is grouped. */
  section: string | null
  /** Exercises: how many, the latest try, and whether they were finished once. */
  problems: number
  try: LessonTry | null
  done: boolean
  /** Video lessons: the topic's videos (none listed while locked). */
  videos: number
  seconds: number
  clips: TopicClip[]
  /** The test: how many questions, the time limit and the latest go. */
  test: { questions: number, minutes: number, last: LessonTry | null }
  locked: boolean
  premium: boolean
  draft: boolean
}
export interface CourseView { id: number, slug: string, title: string, description: string | null, coverUrl: string | null, premium: boolean, draft: boolean, topics: CourseTopic[] }
/** A word as a lesson shows it: "der Apfel", with the pinyin under a Chinese one, its picture, and what the teacher wrote about it. */
export interface WordCard {
  key: string
  emoji: string
  image: string | null
  text: string
  sub: string | null
  meaning: string
  part: WordPart | null
  example: string | null
  exampleMeaning: string | null
  related: string | null
  say: Say
}
export type LessonBlockView
  = | { id: number, kind: 'video', title: string | null, video: PlayableVideo }
    | { id: number, kind: 'text', body: string }
    | { id: number, kind: 'image', url: string, caption: string | null }
    | { id: number, kind: 'audio', url: string, title: string | null, transcript: string | null }
    | { id: number, kind: 'words', words: WordCard[] }
    | { id: number, kind: 'embed', url: string, title: string | null }
    | { id: number, kind: 'file', title: string, url: string | null, name: string, size: number, mime: string }
/** A lesson's lecture page. */
export interface LessonView {
  id: number
  /** What else the lesson has. */
  words: number
  exercises: number
  course: { slug: string, title: string }
  title: string
  summary: string | null
  number: number
  total: number
  durationSec: number
  locked: boolean
  draft: boolean
  blocks: LessonBlockView[]
  positions: Record<string, number>
}

/** Minutes for a duration label, at least 1 when there is any video. */
export function minutes(sec: number): number {
  return sec > 0 ? Math.max(1, Math.round(sec / 60)) : 0
}

/** A title with "3-qism", "1-dars" kept on one line (a non-breaking hyphen after a number). */
export function keepTogether(s: string): string {
  return s.replace(/(\d)-(?=\p{L})/gu, '$1\u2011')
}
