import sharp from 'sharp'

export interface Compressed { data: Buffer, mime: string, width: number | null, height: number | null }

/** Longest side of a stored picture, and of its thumbnail. */
const MAX_SIDE = 1600
const THUMB_SIDE = 320

/**
 * Every picture is stored compressed: WebP no larger than 1600 px (animated GIFs stay animated),
 * plus a 320 px thumbnail. SVG is text and stays as it is. If WebP would come out larger than a
 * small original (a tiny PNG icon, say), the original is kept.
 */
export async function compressImage(input: Uint8Array, mime: string): Promise<{ main: Compressed, thumb: Compressed | null }> {
  const buf = Buffer.from(input)
  if (mime === 'image/svg+xml') {
    const meta = await sharp(buf).metadata().catch(() => null)
    return { main: { data: buf, mime, width: meta?.width ?? null, height: meta?.height ?? null }, thumb: null }
  }
  const animated = mime === 'image/gif' || mime === 'image/webp'
  const web = await sharp(buf, { animated })
    .rotate()
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80, effort: 4, smartSubsample: true })
    .toBuffer({ resolveWithObject: true })
  const height = web.info.pageHeight ?? web.info.height
  let main: Compressed = { data: web.data, mime: 'image/webp', width: web.info.width, height }
  if (web.data.length >= buf.length && mime !== 'image/gif') {
    const meta = await sharp(buf).metadata()
    if ((meta.width ?? 0) <= MAX_SIDE && (meta.height ?? 0) <= MAX_SIDE) main = { data: buf, mime, width: meta.width ?? null, height: meta.height ?? null }
  }
  const small = await sharp(buf).rotate().resize({ width: THUMB_SIDE, height: THUMB_SIDE, fit: 'inside', withoutEnlargement: true }).webp({ quality: 70 }).toBuffer({ resolveWithObject: true })
  return { main, thumb: { data: small.data, mime: 'image/webp', width: small.info.width, height: small.info.height } }
}
