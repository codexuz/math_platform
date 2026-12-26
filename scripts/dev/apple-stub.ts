/**
 * A stand-in for Apple's server, to try Sign in with Apple's server side without an iPhone:
 *
 *   npx tsx scripts/dev/apple-stub.ts            # listens on :4488
 *   APPLE_ID_URL=http://localhost:4488 npm run dev
 *
 * GET /sign?sub=…[&aud=…][&exp=seconds] plays the phone and gives { identityToken, code }. The token and
 * revoke addresses check the client secret's shape and remember what was revoked (GET /revoked).
 */
import { createServer, type IncomingMessage } from 'node:http'
import { randomBytes } from 'node:crypto'
import { decodeJwt, decodeProtectedHeader, exportJWK, generateKeyPair, SignJWT } from 'jose'

const PORT = Number(process.env.PORT || 4488)
const APP = 'uz.botalogim.app'
const { publicKey, privateKey } = await generateKeyPair('RS256', { extractable: true })
const jwks = { keys: [{ ...(await exportJWK(publicKey)), kid: 'stub-1', alg: 'RS256', use: 'sig' }] }
const codes = new Map<string, string>()
const live = new Map<string, string>()
const revoked: string[] = []
const form = async (req: IncomingMessage) => {
  let s = ''
  for await (const c of req) s += c
  return new URLSearchParams(s)
}
const isOurs = (f: URLSearchParams) => {
  try {
    const jwt = f.get('client_secret') ?? ''
    const c = decodeJwt(jwt)
    const h = decodeProtectedHeader(jwt)
    return f.get('client_id') === APP && h.alg === 'ES256' && !!h.kid && !!c.iss && c.sub === APP && c.aud === 'https://appleid.apple.com' && (c.exp ?? 0) * 1000 > Date.now()
  } catch {
    return false
  }
}

createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`)
  const send = (status: number, body: unknown) => {
    res.writeHead(status, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify(body))
  }
  if (url.pathname === '/auth/keys') return send(200, jwks)
  if (url.pathname === '/revoked') return send(200, revoked)
  if (url.pathname === '/sign') {
    const sub = url.searchParams.get('sub') ?? '001.stub'
    const code = randomBytes(12).toString('hex')
    codes.set(code, sub)
    const identityToken = await new SignJWT({ jti: code }).setProtectedHeader({ alg: 'RS256', kid: 'stub-1' })
      .setIssuer('https://appleid.apple.com').setAudience(url.searchParams.get('aud') ?? APP).setSubject(sub).setIssuedAt()
      .setExpirationTime(Math.floor(Date.now() / 1000) + Number(url.searchParams.get('exp') ?? 600)).sign(privateKey)
    return send(200, { identityToken, code })
  }
  if (req.method === 'POST' && (url.pathname === '/auth/token' || url.pathname === '/auth/revoke')) {
    const f = await form(req)
    if (!isOurs(f)) return send(400, { error: 'invalid_client' })
    if (url.pathname === '/auth/token') {
      const sub = codes.get(f.get('code') ?? '')
      codes.delete(f.get('code') ?? '')
      if (!sub || f.get('grant_type') !== 'authorization_code') return send(400, { error: 'invalid_grant' })
      const token = randomBytes(12).toString('hex')
      live.set(token, sub)
      return send(200, { access_token: 'a', token_type: 'Bearer', expires_in: 3600, refresh_token: token })
    }
    const sub = live.get(f.get('token') ?? '')
    if (sub) revoked.push(sub)
    res.writeHead(200)
    return res.end()
  }
  send(404, { error: 'not_found' })
}).listen(PORT, () => console.log(`Apple stub on http://localhost:${PORT}`))
