// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  // The mobile app has its own lint (npx expo lint in mobile/).
  ignores: ['mobile/**']
}, {
  rules: {
    'vue/no-v-html': 'off',
    // Short guards and one-line handlers read better on one line.
    '@stylistic/max-statements-per-line': 'off',
    'no-empty': ['error', { allowEmptyCatch: true }]
  }
})
