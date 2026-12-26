import { z } from 'zod'
import { isAdPlacement } from '#shared/utils/ads'

const Query = z.object({ placement: z.string().refine(isAdPlacement, 'Unknown placement'), lang: z.enum(['uz', 'ru', 'en']).default('uz') })

/** News or an ad for one placement, or null when nothing is due. */
export default defineEventHandler(async (event): Promise<{ ad: PublicAd | null }> => {
  const { placement, lang } = queryValid(event, Query)
  setHeader(event, 'cache-control', 'no-store')
  const user = await sessionUser(event)
  return { ad: await serveHouseAd(placement as AdPlacement, { lang, userId: user?.id }) }
})
