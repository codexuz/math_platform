const path = require('node:path')
const { getDefaultConfig } = require('expo/metro-config')
const { withNativewind } = require('nativewind/metro')

const config = getDefaultConfig(__dirname)
// The app reuses the website's translations and region list (../i18n, ../shared).
config.watchFolders = [path.resolve(__dirname, '../i18n'), path.resolve(__dirname, '../shared')]

module.exports = withNativewind(config, { inlineRem: 16 })
