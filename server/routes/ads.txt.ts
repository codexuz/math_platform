/**
 * ads.txt for Google AdSense: names the publisher allowed to sell ads on this site. Made from the
 * publisher id saved in the admin's ad settings; 404 until there is one.
 */
export default defineEventHandler(async (event) => {
  const s = await getAdsSettings()
  if (!s.adsenseClient) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  setHeader(event, 'cache-control', 'public, max-age=3600')
  return `google.com, ${s.adsenseClient.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n`
})
