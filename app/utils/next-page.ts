/** Where to go after signing in: a page of this site, else the app. */
export const nextPage = (v: unknown) => (typeof v === 'string' && v.startsWith('/') && !v.startsWith('//') ? v : '/app')
