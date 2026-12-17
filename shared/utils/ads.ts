/**
 * Ads: where they can show (placements), how they look (formats), and the admin's settings.
 * A placement is served by a house ad (made in the admin), by Google AdSense, or by nothing.
 */

export type AdFormat = 'display' | 'native' | 'text' | 'anchor' | 'interstitial'
export const AD_FORMATS: AdFormat[] = ['display', 'native', 'text', 'anchor', 'interstitial']

export type AdPlacement = 'home_top' | 'home_feed' | 'catalogue' | 'results' | 'practice_end' | 'anchor' | 'interstitial'

export interface PlacementDef {
  key: AdPlacement
  label: string
  where: string
  /** The formats a house ad may take here. */
  formats: AdFormat[]
}

export const AD_PLACEMENTS: PlacementDef[] = [
  { key: 'home_top', label: 'Home, top', where: 'Home page, under the stories', formats: ['display', 'native', 'text'] },
  { key: 'home_feed', label: 'Home, between sections', where: 'Home page, between the plan and the tests', formats: ['native', 'display', 'text'] },
  { key: 'catalogue', label: 'Tests list', where: 'Mock tests page, after the first tests', formats: ['native', 'display', 'text'] },
  { key: 'results', label: 'Results', where: 'Results page, under the score', formats: ['display', 'native', 'text'] },
  { key: 'practice_end', label: 'Practice end', where: 'After the last question of a practice', formats: ['native', 'display', 'text'] },
  { key: 'anchor', label: 'Bottom bar', where: 'A bar stuck to the bottom of every student page; it can be closed', formats: ['anchor'] },
  { key: 'interstitial', label: 'Full screen', where: 'Between a finished test and its results', formats: ['interstitial'] }
]

export const isAdPlacement = (v: unknown): v is AdPlacement => AD_PLACEMENTS.some(p => p.key === v)
export const placementDef = (key: string) => AD_PLACEMENTS.find(p => p.key === key)

export type AdProvider = 'house' | 'adsense' | 'off'

export interface AdsSettings {
  /** Ads on or off everywhere. */
  enabled: boolean
  /** The AdSense publisher id, ca-pub-…; needed for any AdSense placement. */
  adsenseClient: string
  placements: Record<AdPlacement, { provider: AdProvider, slot: string }>
  /** At most one full-screen ad every this many minutes, per browser. */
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

/** What a student's browser gets about one house ad. */
export interface PublicAd {
  id: number
  format: AdFormat
  title: string | null
  body: string | null
  cta: string | null
  imageUrl: string | null
  imageWideUrl: string | null
  advertiser: string | null
  /** The domain the ad leads to, shown on text ads. */
  domain: string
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

/** Only web links may be ad targets. */
export const isAdUrl = (v: string) => /^https?:\/\/[^\s]+$/i.test(v) && !!adDomain(v)
