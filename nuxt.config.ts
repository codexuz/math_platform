const siteName = 'Bötaloğim'
const siteUrl = (process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxt/ui', 'nuxt-auth-utils', '@nuxtjs/i18n'],
  devtools: { enabled: true },

  app: {
    head: {
      htmlAttrs: { lang: 'uz' },
      title: siteName,
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#5a36d6' }
      ],
      // A PNG for sharp screens, ICO for the rest, a full-bleed PNG for iOS and the manifest's for Android.
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '16x16 32x32 48x48' },
        { rel: 'icon', type: 'image/png', href: '/favicon.png', sizes: '96x96' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' }
      ]
    }
  },
  css: ['katex/dist/katex.min.css', '~/assets/css/main.css'],

  // The marketing pages stay light (they are designed on white and blue); the app follows the device.
  colorMode: { preference: 'light' },

  runtimeConfig: {
    databaseUrl: process.env.DATABASE_URL,
    // Who runs the site and how to reach them, for the privacy policy (NUXT_PUBLIC_OPERATOR_NAME, NUXT_PUBLIC_CONTACT_EMAIL).
    public: { siteName, siteUrl, operatorName: '', contactEmail: '' }
  },

  routeRules: {
    '/**': {
      headers: {
        'X-Frame-Options': 'SAMEORIGIN',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin'
      }
    },
    // Pages that existed before courses held everything: old links lead to the path.
    ...Object.fromEntries(['exam', 'topics', 'lessons', 'contests', 'mistakes', 'analytics', 'settings']
      .flatMap(p => [`/app/${p}`, `/app/${p}/**`]).map(p => [p, { redirect: '/app' }])),
    // The phone, Telegram, sign-out and deletion moved there with one account per student.
    '/app/parents': { redirect: '/app/profile' },
    // The tab is called Tests now; /app/practice/<id> is still the practice player.
    '/app/practice': { redirect: '/app/tests' },
    '/admin/questions': { redirect: '/admin/courses' },
    '/admin/questions/**': { redirect: '/admin/courses' }
  },

  sourcemap: { server: false, client: false },
  compatibilityDate: '2026-06-30',

  eslint: {
    config: { stylistic: { commaDangle: 'never', braceStyle: '1tbs' } }
  },

  fonts: {
    families: [
      { name: 'Onest', provider: 'google', weights: [400, 500, 600, 700, 800, 900], subsets: ['latin', 'latin-ext', 'cyrillic'] }
    ]
  },

  // Uzbek (Latin) first, then Russian and English. The address stays the same in every language:
  // the choice is kept in a cookie (the browser's language on a first visit).
  i18n: {
    strategy: 'no_prefix',
    defaultLocale: 'uz',
    locales: [
      { code: 'uz', language: 'uz-Latn', name: 'O‘zbekcha', files: ['uz.json', 'game.uz.json'] },
      { code: 'ru', language: 'ru-RU', name: 'Русский', files: ['ru.json', 'game.ru.json'] },
      { code: 'en', language: 'en-GB', name: 'English', files: ['en.json', 'game.en.json'] }
    ],
    detectBrowserLanguage: { useCookie: true, cookieKey: 'lang', redirectOn: 'root', fallbackLocale: 'uz' }
  }
})
