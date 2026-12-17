export default defineAppConfig({
  ui: {
    colors: {
      primary: 'dodger',
      secondary: 'sun',
      neutral: 'slate'
    },
    button: {
      slots: { base: 'font-bold rounded-xl touch-manipulation' }
    },
    card: {
      slots: { root: 'rounded-2xl' }
    }
  }
})
