import { z } from 'zod'
import { isAdPlacement } from '#shared/utils/ads'

const Query = z.object({ placement: z.string().refine(isAdPlacement, 'Unknown placement') })

/** A house ad for one placement, or null (ads off, the placement is not served by house ads, or none is running). */
export default defineEventHandler(async (event) => {
  const { placement } = queryValid(event, Query)
  setHeader(event, 'cache-control', 'no-store')
  const s = await getAdsSettings()
  if (!s.enabled || s.placements[placement as AdPlacement].provider !== 'house' || !(await adsAllowed(event))) return { ad: null }
  return { ad: await serveHouseAd(event, placement as AdPlacement) }
})
