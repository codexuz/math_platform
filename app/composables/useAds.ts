/**
 * Ads in the student app: the settings (who serves each placement), Google AdSense's script, and
 * the full-screen ad shown between a finished test and its results.
 */
export interface AdsConfig {
  enabled: boolean
  adsenseClient: string | null
  placements: Record<AdPlacement, { provider: AdProvider, slot: string | null }>
  interstitialEveryMin: number
  anchorHideHours: number
}

export function useAdsConfig() {
  return useFetch<AdsConfig>('/api/ads/config', { key: 'ads-config', dedupe: 'defer' })
}

/** Loads AdSense's script once (it also runs AdSense Auto ads, such as its own anchor and vignette ads). */
export function loadAdsense(client: string) {
  if (!import.meta.client || document.querySelector('script[data-adsense]')) return
  const s = document.createElement('script')
  s.async = true
  s.crossOrigin = 'anonymous'
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`
  s.dataset.adsense = '1'
  document.head.appendChild(s)
}

/** Counts an ad as seen once at least half of it has been on screen for a second. */
export function useAdView(el: Ref<HTMLElement | null | undefined>, report: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined
  let done = false
  let io: IntersectionObserver | undefined
  onMounted(() => {
    if (typeof IntersectionObserver === 'undefined') return
    io = new IntersectionObserver((entries) => {
      const seen = entries.some(e => e.isIntersecting && e.intersectionRatio >= 0.5)
      if (seen && !done && !timer) {
        timer = setTimeout(() => {
          done = true
          report()
          io?.disconnect()
        }, 1000)
      } else if (!seen && timer) {
        clearTimeout(timer)
        timer = undefined
      }
    }, { threshold: [0, 0.5, 1] })
    watch(el, (node, old) => {
      if (old) io?.unobserve(old)
      if (node && !done) io?.observe(node)
    }, { immediate: true })
  })
  onBeforeUnmount(() => {
    clearTimeout(timer)
    io?.disconnect()
  })
}

export function reportAdView(id: number, placement: AdPlacement) {
  const body = JSON.stringify({ id, placement })
  try {
    if (navigator.sendBeacon?.('/api/ads/view', new Blob([body], { type: 'application/json' }))) return
  } catch {
    // fall back to fetch
  }
  fetch('/api/ads/view', { method: 'POST', body, headers: { 'content-type': 'application/json' }, keepalive: true }).catch(() => {})
}

export const adClickUrl = (id: number, placement: AdPlacement) => `/api/ads/click/${id}?p=${placement}`

const INTERSTITIAL_KEY = 'ad-interstitial-at'

/**
 * The full-screen ad: `maybeShow()` opens it when one may be shown now and resolves once it is
 * closed (at once when none is shown), so the caller can go on to the next page afterwards.
 */
export function useInterstitial() {
  const state = useState<{ ad: PublicAd | null, provider: AdProvider, slot: string | null, done: (() => void) | null }>('ad-interstitial', () => ({ ad: null, provider: 'off', slot: null, done: null }))
  async function maybeShow(): Promise<void> {
    if (!import.meta.client) return
    try {
      const cfg = await $fetch<AdsConfig>('/api/ads/config')
      const p = cfg.placements.interstitial
      if (!cfg.enabled || p.provider !== 'house') return
      const last = Number(localStorage.getItem(INTERSTITIAL_KEY) || 0)
      if (Date.now() - last < cfg.interstitialEveryMin * 60_000) return
      const { ad } = await $fetch<{ ad: PublicAd | null }>('/api/ads/serve', { query: { placement: 'interstitial' } })
      if (!ad) return
      localStorage.setItem(INTERSTITIAL_KEY, String(Date.now()))
      await new Promise<void>((resolve) => {
        state.value = { ad, provider: 'house', slot: null, done: resolve }
      })
    } catch {
      // An ad never blocks the way to the results.
    }
  }
  function close() {
    const done = state.value.done
    state.value = { ad: null, provider: 'off', slot: null, done: null }
    done?.()
  }
  return { state, maybeShow, close }
}
