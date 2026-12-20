// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config')
const expoConfig = require('eslint-config-expo/flat')

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*', '.expo/*', 'src/components/ui/*'] },
  // eslint-plugin-react cannot detect the version under ESLint 10.
  { settings: { react: { version: '19.3' } } },
])
