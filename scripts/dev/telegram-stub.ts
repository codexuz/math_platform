/**
 * A stand-in for oauth.telegram.org, to try Telegram sign-in locally without a bot:
 *
 *   npx tsx scripts/dev/telegram-stub.ts            # listens on :4455
 *   TELEGRAM_OAUTH_URL=http://localhost:4455 npm run dev
 *
 * Then in admin → Sign-in: Client ID 123456789, Client Secret stub-secret, switch on. The stub
 * shows a consent page where you type the Telegram account to sign in as. It checks what Telegram
 * checks (client, redirect address, PKCE, one-time codes) and signs ID tokens with its own key.
 * POST /widget-token signs an ID token the way the login widget's popup hands one over, for tests.
 * The app only uses TELEGRAM_OAUTH_URL in development.
 */
import { createServer } from 'node:http'
import { createHash, randomBytes } from 'node:crypto'
import { exportJWK, generateKeyPair, SignJWT } from 'jose'

const PORT = Number(process.env.PORT || 4455)
const CLIENT_ID = process.env.STUB_CLIENT_ID || '123456789'
const CLIENT_SECRET = process.env.STUB_CLIENT_SECRET || 'stub-secret'
const ISSUER = 'https://oauth.telegram.org'

const { publicKey, privateKey } = await generateKeyPair('RS256', { extractable: true })
const jwks = { keys: [{ ...(await exportJWK(publicKey)), kid: 'stub-1', alg: 'RS256', use: 'sig' }] }

interface Pending { redirectUri: string, challenge: string, nonce: string | null, scope: string[], claims: Record<string, unknown>, at: number }
const codes = new Map<string, Pending>()
const esc = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)

createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`)
  const send = (status: number, body: unknown, type = 'application/json') => {
    res.writeHead(status, { 'Content-Type': type })
    res.end(type === 'application/json' ? JSON.stringify(body) : String(body))
  }
  try {
    if (url.pathname === '/.well-known/jwks.json') return send(200, jwks)

    if (url.pathname === '/auth' && req.method === 'GET') {
      const q = Object.fromEntries(url.searchParams)
      if (q.client_id !== CLIENT_ID) return send(400, 'Unknown client_id', 'text/plain')
      if (q.response_type !== 'code' || q.code_challenge_method !== 'S256' || !q.code_challenge) return send(400, 'Needs response_type=code and an S256 code_challenge', 'text/plain')
      if (!q.redirect_uri?.endsWith('/api/auth/telegram/callback')) return send(400, 'redirect_uri is not an allowed URL', 'text/plain')
      const hidden = ['redirect_uri', 'state', 'nonce', 'code_challenge', 'scope'].map(k => `<input type="hidden" name="${k}" value="${esc(q[k] ?? '')}">`).join('')
      return send(200, `<!doctype html><meta name="viewport" content="width=device-width"><title>Telegram (stub)</title>
<body style="font-family:system-ui;max-width:22rem;margin:3rem auto;padding:0 1rem">
<h1 style="font-size:1.2rem">Log in to the app (stub)</h1><p>Scopes: ${esc(q.scope ?? '')}</p>
<form method="post" action="/auth/decide">${hidden}
<label>Telegram user id <input name="id" value="987654321" data-testid="stub-id"></label><br>
<label>Name <input name="name" value="Ali Valiyev" data-testid="stub-name"></label><br>
<label>Username <input name="username" value="ali_v" data-testid="stub-username"></label><br>
<label>Phone <input name="phone" value="" placeholder="998901234567" data-testid="stub-phone"></label><br><br>
<button name="decision" value="allow" data-testid="stub-allow">Accept</button>
<button name="decision" value="deny" data-testid="stub-deny">Cancel</button></form>`, 'text/html; charset=utf-8')
    }

    if (url.pathname === '/auth/decide' && req.method === 'POST') {
      const f = new URLSearchParams(await body(req))
      const back = new URL(f.get('redirect_uri')!)
      back.searchParams.set('state', f.get('state') ?? '')
      if (f.get('decision') !== 'allow') {
        back.searchParams.set('error', 'access_denied')
      } else {
        const code = randomBytes(16).toString('hex')
        const scope = (f.get('scope') ?? '').split(' ')
        const id = Number(f.get('id'))
        codes.set(code, {
          redirectUri: f.get('redirect_uri')!,
          challenge: f.get('code_challenge')!,
          nonce: f.get('nonce') || null,
          scope,
          at: Date.now(),
          claims: {
            ...(scope.includes('profile') ? { id, name: f.get('name'), preferred_username: f.get('username') || undefined } : {}),
            ...(scope.includes('phone') && f.get('phone') ? { phone_number: f.get('phone'), phone_number_verified: true } : {}),
            sub: `sub-${id}`
          }
        })
        back.searchParams.set('code', code)
      }
      res.writeHead(302, { Location: back.toString() })
      return res.end()
    }

    if (url.pathname === '/token' && req.method === 'POST') {
      const auth = Buffer.from((req.headers.authorization ?? '').replace(/^Basic /, ''), 'base64').toString()
      if (auth !== `${CLIENT_ID}:${CLIENT_SECRET}`) return send(401, { error: 'invalid_client' })
      const f = new URLSearchParams(await body(req))
      const p = codes.get(f.get('code') ?? '')
      codes.delete(f.get('code') ?? '')
      if (!p || Date.now() - p.at > 5 * 60_000) return send(400, { error: 'invalid_grant' })
      if (f.get('grant_type') !== 'authorization_code' || f.get('redirect_uri') !== p.redirectUri) return send(400, { error: 'invalid_request' })
      const challenge = createHash('sha256').update(f.get('code_verifier') ?? '').digest('base64url')
      if (challenge !== p.challenge) return send(400, { error: 'invalid_grant', error_description: 'PKCE verification failed' })
      const { sub, ...rest } = p.claims
      const idToken = await new SignJWT({ ...rest, ...(p.nonce ? { nonce: p.nonce } : {}) })
        .setProtectedHeader({ alg: 'RS256', kid: 'stub-1' }).setIssuer(ISSUER).setAudience(CLIENT_ID)
        .setSubject(String(sub)).setIssuedAt().setExpirationTime('1h').sign(privateKey)
      return send(200, { access_token: randomBytes(16).toString('hex'), token_type: 'Bearer', expires_in: 3600, id_token: idToken })
    }
    // The login widget hands the page an ID token straight from its popup. Tests sign one here:
    // POST /widget-token {"id":…,"name":…,"username":…,"nonce":…} (CORS open for browser tests).
    if (url.pathname === '/widget-token') {
      res.setHeader('Access-Control-Allow-Origin', '*')
      res.setHeader('Access-Control-Allow-Headers', 'content-type')
      if (req.method === 'OPTIONS') return send(204, '', 'text/plain')
      const c = JSON.parse(await body(req) || '{}') as { id: number, name?: string, username?: string, phone?: string, nonce?: string, aud?: string }
      const idToken = await new SignJWT({ id: c.id, name: c.name, preferred_username: c.username, ...(c.phone ? { phone_number: c.phone, phone_number_verified: true } : {}), ...(c.nonce ? { nonce: c.nonce } : {}) })
        .setProtectedHeader({ alg: 'RS256', kid: 'stub-1' }).setIssuer(ISSUER).setAudience(c.aud ?? CLIENT_ID)
        .setSubject(`sub-${c.id}`).setIssuedAt().setExpirationTime('1h').sign(privateKey)
      return send(200, { id_token: idToken })
    }
    send(404, { error: 'not_found' })
  } catch (e) {
    send(500, { error: (e as Error).message })
  }
}).listen(PORT, () => console.log(`Telegram stub on http://localhost:${PORT} (client ${CLIENT_ID} / ${CLIENT_SECRET})`))

function body(req: import('node:http').IncomingMessage) {
  return new Promise<string>((resolve) => {
    let s = ''
    req.on('data', (c) => { s += c })
    req.on('end', () => resolve(s))
  })
}
