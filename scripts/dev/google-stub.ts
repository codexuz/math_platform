/**
 * A stand-in for Google's sign-in, to try it locally without a Google Cloud client:
 *
 *   npx tsx scripts/dev/google-stub.ts            # listens on :4477
 *   GOOGLE_OAUTH_URL=http://localhost:4477 GOOGLE_CLIENT_ID=stub.apps.googleusercontent.com GOOGLE_CLIENT_SECRET=stub-secret npm run dev
 *
 * It shows a page where you type the Google account to sign in as, checks what Google checks
 * (client, redirect address, PKCE, one-time codes) and signs ID tokens with its own key. The app
 * only uses GOOGLE_OAUTH_URL in development.
 */
import { createServer, type IncomingMessage } from 'node:http'
import { createHash, randomBytes } from 'node:crypto'
import { exportJWK, generateKeyPair, SignJWT } from 'jose'

const PORT = Number(process.env.PORT || 4477)
const CLIENT_ID = 'stub.apps.googleusercontent.com'
const CLIENT_SECRET = 'stub-secret'

const { publicKey, privateKey } = await generateKeyPair('RS256', { extractable: true })
const jwks = { keys: [{ ...(await exportJWK(publicKey)), kid: 'stub-1', alg: 'RS256', use: 'sig' }] }
const codes = new Map<string, { redirectUri: string, challenge: string, nonce: string, sub: string, name: string, email: string }>()
const esc = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
const form = async (req: IncomingMessage) => {
  let s = ''
  for await (const c of req) s += c
  return new URLSearchParams(s)
}

createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`)
  const send = (status: number, body: unknown, type = 'application/json') => {
    res.writeHead(status, { 'Content-Type': type })
    res.end(type === 'application/json' ? JSON.stringify(body) : String(body))
  }
  if (url.pathname === '/certs') return send(200, jwks)

  if (url.pathname === '/auth' && req.method === 'GET') {
    const q = Object.fromEntries(url.searchParams)
    if (q.client_id !== CLIENT_ID) return send(400, 'Unknown client_id', 'text/plain')
    if (q.response_type !== 'code' || q.code_challenge_method !== 'S256' || !q.code_challenge || !q.scope?.split(' ').includes('openid')) return send(400, 'Needs response_type=code, scope openid and an S256 code_challenge', 'text/plain')
    if (!q.redirect_uri?.endsWith('/api/auth/google/callback')) return send(400, 'redirect_uri_mismatch', 'text/plain')
    const hidden = ['redirect_uri', 'state', 'nonce', 'code_challenge'].map(k => `<input type="hidden" name="${k}" value="${esc(q[k] ?? '')}">`).join('')
    return send(200, `<!doctype html><meta name="viewport" content="width=device-width"><title>Google (stub)</title>
<body style="font-family:system-ui;max-width:22rem;margin:3rem auto;padding:0 1rem">
<h1 style="font-size:1.2rem">Choose an account (stub)</h1>
<form method="post" action="/decide">${hidden}
<label>Account id <input name="sub" value="1001" data-testid="stub-sub"></label><br>
<label>Name <input name="name" value="Ali Valiyev" data-testid="stub-name"></label><br>
<label>E-mail <input name="email" value="ali@example.com" data-testid="stub-email"></label><br><br>
<button name="decision" value="allow" data-testid="stub-allow">Continue</button>
<button name="decision" value="deny" data-testid="stub-deny">Cancel</button></form>`, 'text/html; charset=utf-8')
  }

  if (url.pathname === '/decide' && req.method === 'POST') {
    const f = Object.fromEntries(await form(req)) as Record<string, string>
    const back = new URL(f.redirect_uri!)
    back.searchParams.set('state', f.state!)
    if (f.decision === 'allow') {
      const code = randomBytes(16).toString('hex')
      codes.set(code, { redirectUri: f.redirect_uri!, challenge: f.code_challenge!, nonce: f.nonce!, sub: f.sub!, name: f.name!, email: f.email! })
      back.searchParams.set('code', code)
    } else {
      back.searchParams.set('error', 'access_denied')
    }
    res.writeHead(302, { Location: back.toString() })
    return res.end()
  }

  if (url.pathname === '/token' && req.method === 'POST') {
    const auth = Buffer.from((req.headers.authorization ?? '').replace(/^Basic /, ''), 'base64').toString()
    if (auth !== `${CLIENT_ID}:${CLIENT_SECRET}`) return send(401, { error: 'invalid_client' })
    const f = await form(req)
    const p = codes.get(f.get('code') ?? '')
    codes.delete(f.get('code') ?? '')
    const challenge = createHash('sha256').update(f.get('code_verifier') ?? '').digest('base64url')
    if (!p || f.get('grant_type') !== 'authorization_code' || f.get('redirect_uri') !== p.redirectUri || challenge !== p.challenge) return send(400, { error: 'invalid_grant' })
    const idToken = await new SignJWT({ name: p.name, email: p.email, email_verified: true, nonce: p.nonce })
      .setProtectedHeader({ alg: 'RS256', kid: 'stub-1' }).setIssuer('https://accounts.google.com').setAudience(CLIENT_ID)
      .setSubject(p.sub).setIssuedAt().setExpirationTime('1h').sign(privateKey)
    return send(200, { access_token: randomBytes(16).toString('hex'), token_type: 'Bearer', expires_in: 3600, id_token: idToken })
  }
  send(404, { error: 'not_found' })
}).listen(PORT, () => console.log(`Google stub on http://localhost:${PORT} (client ${CLIENT_ID} / ${CLIENT_SECRET})`))
