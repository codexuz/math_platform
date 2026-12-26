/**
 * News and ads on the student site: the settings (who serves each placement), Google AdSense's script,
 * and the sheets and full pages that come up over a page.
 */
export interface AdsConfig {
  adsenseClient: string | null
  placements: Record<AdPlacement, { provider: AdProvider, slot: string | null }>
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

/** News and ads that come up over the page: a sheet from the bottom or a full page, as the admin made them. */
export function useNotice() {
  const state = useState<{ ad: PublicAd | null, placement: AdPlacement, done: ((followed: boolean) => void) | null }>('notice', () => ({ ad: null, placement: 'home', done: null }))
  const { locale } = useI18n()
  /** Shows what is due in this place, if anything, and resolves once it is closed: true when the learner followed it to another page of the site. The server knows how often one may come. */
  async function show(placement: AdPlacement): Promise<boolean> {
    if (!import.meta.client || state.value.ad) return false
    try {
      const { ad } = await $fetch<{ ad: PublicAd | null }>('/api/ads/serve', { query: { placement, lang: locale.value } })
      if (!ad || !isPopup(ad.format)) return false
      return await new Promise<boolean>((resolve) => { state.value = { ad, placement, done: resolve } })
    } catch {
      // It never stands in the way of the page behind it.
      return false
    }
  }
  function close(followed = false) {
    const { done } = state.value
    state.value = { ...state.value, ad: null, done: null }
    done?.(followed)
  }
  return { state, show, close }
}
