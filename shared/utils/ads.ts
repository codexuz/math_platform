/**
 * News and ads: where they can show (placements), how they look (formats), and the admin's settings.
 * A placement is served by the admin's own (house) items, by Google AdSense, or by nothing. Items are
 * the school's own news, which always runs, or ads, which one switch turns off.
 */
import { tashkentDay } from './day'

/** `sheet` slides up from the bottom, `interstitial` is a page of its own; both count down before they can be closed. */
export type AdFormat = 'display' | 'native' | 'text' | 'anchor' | 'sheet' | 'interstitial'
export const AD_FORMATS: AdFormat[] = ['sheet', 'interstitial', 'native', 'display', 'text', 'anchor']
export const POPUP_FORMATS: AdFormat[] = ['sheet', 'interstitial']
export const isPopup = (f: AdFormat) => POPUP_FORMATS.includes(f)

/** News is labelled as news; whatever somebody else pays for has to be an ad. */
export type AdKind = 'news' | 'ad'
/** How often a learner gets the same sheet or full page. */
export type AdRepeat = 'once' | 'daily' | 'always'
export const COUNTDOWN_MAX = 15

export type AdPlacement = 'home' | 'results' | 'practice_end' | 'anchor' | 'interstitial'

export interface PlacementDef {
  key: AdPlacement
  label: string
  where: string
  /** The formats a house ad may take here. */
  formats: AdFormat[]
}

export const AD_PLACEMENTS: PlacementDef[] = [
  { key: 'home', label: 'Home screen', where: 'When a learner opens the app or the website', formats: ['sheet', 'interstitial'] },
  { key: 'results', label: 'Results', where: 'Results page, under the score', formats: ['display', 'native', 'text'] },
  { key: 'practice_end', label: 'Practice end', where: 'After the last question of a practice', formats: ['native', 'display', 'text'] },
  { key: 'anchor', label: 'Bottom bar', where: 'A bar stuck to the bottom of the results page; it can be closed', formats: ['anchor'] },
  { key: 'interstitial', label: 'After a test', where: 'Between a finished test and its results', formats: ['sheet', 'interstitial'] }
]

export const isAdPlacement = (v: unknown): v is AdPlacement => AD_PLACEMENTS.some(p => p.key === v)
export const placementDef = (key: string) => AD_PLACEMENTS.find(p => p.key === key)

export type AdProvider = 'house' | 'adsense' | 'off'

export interface AdsSettings {
  /** Ads on or off everywhere; news does not need it. */
  enabled: boolean
  /** The AdSense publisher id, ca-pub-…; needed for any AdSense placement. */
  adsenseClient: string
  placements: Record<AdPlacement, { provider: AdProvider, slot: string }>
  /** At most one sheet or full page every this many minutes, per learner. */
  interstitialEveryMin: number
  /** A closed bottom bar stays closed for this many hours. */
  anchorHideHours: number
}

export const DEFAULT_ADS: AdsSettings = {
  enabled: false,
  adsenseClient: '',
  placements: Object.fromEntries(AD_PLACEMENTS.map(p => [p.key, { provider: 'house', slot: '' }])) as AdsSettings['placements'],
  interstitialEveryMin: 10,
  anchorHideHours: 12
}

export const ADSENSE_CLIENT_RE = /^ca-pub-\d{10,20}$/

/** Settings as stored, completed with the defaults (new placements, missing fields). */
export function adsSettings(v: unknown): AdsSettings {
  const s = (v && typeof v === 'object' ? v : {}) as Partial<AdsSettings>
  const placements = { ...DEFAULT_ADS.placements }
  for (const p of AD_PLACEMENTS) {
    const got = s.placements?.[p.key]
    if (got && ['house', 'adsense', 'off'].includes(got.provider)) placements[p.key] = { provider: got.provider, slot: typeof got.slot === 'string' ? got.slot : '' }
  }
  return {
    enabled: s.enabled === true,
    adsenseClient: typeof s.adsenseClient === 'string' && ADSENSE_CLIENT_RE.test(s.adsenseClient) ? s.adsenseClient : '',
    placements,
    interstitialEveryMin: Number.isFinite(s.interstitialEveryMin) ? Math.max(0, Math.min(1440, Number(s.interstitialEveryMin))) : DEFAULT_ADS.interstitialEveryMin,
    anchorHideHours: Number.isFinite(s.anchorHideHours) ? Math.max(0, Math.min(720, Number(s.anchorHideHours))) : DEFAULT_ADS.anchorHideHours
  }
}

/** What the website and the app get about one item. */
export interface PublicAd {
  id: number
  kind: AdKind
  format: AdFormat
  title: string | null
  body: string | null
  cta: string | null
  imageUrl: string | null
  imageWideUrl: string | null
  advertiser: string | null
  /** Where a tap leads: a web page, a page of the app (/app/…), or nowhere. */
  url: string | null
  /** The domain it leads to, shown on text ads; empty for our own pages. */
  domain: string
  /** Seconds before a sheet or a full page can be closed. */
  countdownSec: number
}

/** Title, text and button in another language; what is missing is shown in Uzbek. */
export interface AdText { title?: string, body?: string, cta?: string }
export type AdTexts = { ru?: AdText, en?: AdText }

export function adText(ad: { title: string | null, body: string | null, cta: string | null, texts?: AdTexts | null }, lang: string) {
  const other = lang === 'ru' || lang === 'en' ? ad.texts?.[lang] : undefined
  return { title: other?.title || ad.title, body: other?.body || ad.body, cta: other?.cta || ad.cta }
}

/** Whether a learner who saw it at `seenAt` may get it again; days are Tashkent's. */
export function dueAgain(repeat: AdRepeat, seenAt: Date | null, now: Date = new Date()): boolean {
  if (!seenAt || repeat === 'always') return true
  return repeat === 'daily' && tashkentDay(seenAt) !== tashkentDay(now)
}

/** Whether an item may run in a placement: news unless the place is off, ads only while ads are on and we fill the place. */
export function mayRun(kind: AdKind, provider: AdProvider, adsOn: boolean): boolean {
  return kind === 'news' ? provider !== 'off' : adsOn && provider === 'house'
}

export interface AdCandidate { id: number, weight: number }

/** One ad picked at random, each as likely as its weight. */
export function pickWeighted<T extends AdCandidate>(ads: T[], rnd: number = Math.random()): T | null {
  const list = ads.filter(a => a.weight > 0)
  const total = list.reduce((s, a) => s + a.weight, 0)
  if (!total) return null
  let at = rnd * total
  for (const a of list) {
    at -= a.weight
    if (at < 0) return a
  }
  return list.at(-1) ?? null
}

export function adDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

/** A web page. Pages of the app are links too, see isStoryLink. */
export const isAdUrl = (v: string) => /^https?:\/\/[^\s]+$/i.test(v) && !!adDomain(v)
