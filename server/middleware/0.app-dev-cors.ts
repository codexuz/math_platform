/**
 * Development only: lets the Expo web preview (another localhost port) call the API with its
 * bearer token. The native app does not need CORS, and production sends no CORS headers.
 */
export default defineEventHandler((event) => {
  if (!import.meta.dev || !event.path.startsWith('/api/')) return
  const origin = getRequestHeader(event, 'origin')
  if (!origin || !/^http:\/\/(localhost|127\.0\.0\.1):(8081|19006)$/.test(origin)) return
  setResponseHeaders(event, {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-Profile',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Vary': 'Origin'
  })
  if (event.method === 'OPTIONS') {
    setResponseStatus(event, 204)
    return ''
  }
})
