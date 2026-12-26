import { FLAGS } from '../../../shared/flags'

/** A flag as a picture: `/flags/de.svg`. */
export default defineEventHandler((event) => {
  const country = /^([a-z]{2})\.svg$/.exec(getRouterParam(event, 'file') ?? '')?.[1]
  const svg = country && Object.hasOwn(FLAGS, country) ? FLAGS[country] : undefined
  if (!svg) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  setHeaders(event, { 'content-type': 'image/svg+xml', 'cache-control': 'public, max-age=2592000' })
  return svg
})
