import { ADSENSE_CLIENT_RE, adsSettings } from '#shared/utils/ads'
import { z } from 'zod'

const Placement = z.object({ provider: z.enum(['house', 'adsense', 'off']), slot: z.string().trim().max(40).regex(/^\d*$/, 'An AdSense slot id is digits only') })
const Body = z.object({
  enabled: z.boolean(),
  adsenseClient: z.string().trim().max(40).refine(v => !v || ADSENSE_CLIENT_RE.test(v), 'The publisher id looks like ca-pub-1234567890123456'),
  placements: z.record(z.string(), Placement),
  interstitialEveryMin: z.number().int().min(0).max(1440),
  anchorHideHours: z.number().int().min(0).max(720)
})

/** Saves who serves each placement (house ads, AdSense or nothing) and the AdSense publisher id. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const body = await readValid(event, Body)
  const usesAdsense = Object.values(body.placements).some(p => p.provider === 'adsense')
  if (usesAdsense && !body.adsenseClient) throw createError({ statusCode: 400, statusMessage: 'Enter the AdSense publisher id (ca-pub-…) to use AdSense.' })
  const next = adsSettings(body)
  await setSetting('ads', next, user.id)
  return next
})
