module.exports = function (api) {
  api.cache(true)

  return {
    presets: [['babel-preset-expo']],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./'],
          alias: {
            // The website's shared data (translations, regions): ../i18n, ../shared.
            '@site': '../',
            '@': './src',
            'tailwind.config': './tailwind.config.js',
          },
        },
      ],
      'react-native-worklets/plugin',
    ],
  }
}
