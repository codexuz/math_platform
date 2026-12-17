// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  rules: {
    'vue/no-v-html': 'off',
    // Short guards and one-line handlers read better on one line.
    '@stylistic/max-statements-per-line': 'off',
    'no-empty': ['error', { allowEmptyCatch: true }]
  }
})
