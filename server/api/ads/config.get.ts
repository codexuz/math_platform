/** What the student site needs to place news and ads: who serves each placement. */
export default defineEventHandler(async (event) => {
  const s = await getAdsSettings()
  const adsense = s.enabled && !!s.adsenseClient && adsenseAllowed(event)
  return {
    adsenseClient: adsense ? s.adsenseClient : null,
    placements: Object.fromEntries(Object.entries(s.placements).map(([k, p]) => [k, {
      // Where AdSense cannot show, our own news still may.
      provider: p.provider === 'adsense' && !adsense ? 'house' : p.provider,
      slot: p.slot || null
    }])) as Record<AdPlacement, { provider: AdProvider, slot: string | null }>,
    anchorHideHours: s.anchorHideHours
  }
})
