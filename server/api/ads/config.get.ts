/** What the student app needs to place ads: on or off, and who serves each placement. */
export default defineEventHandler(async (event) => {
  const s = await getAdsSettings()
  return {
    enabled: s.enabled && await adsAllowed(event),
    adsenseClient: s.adsenseClient || null,
    placements: Object.fromEntries(Object.entries(s.placements).map(([k, p]) => [k, {
      // An AdSense placement without a publisher id cannot show anything.
      provider: p.provider === 'adsense' && !s.adsenseClient ? 'off' : p.provider,
      slot: p.slot || null
    }])) as Record<AdPlacement, { provider: AdProvider, slot: string | null }>,
    interstitialEveryMin: s.interstitialEveryMin,
    anchorHideHours: s.anchorHideHours
  }
})
