/**
 * Nuxt UI theme. Corners stay at Nuxt UI's defaults (buttons rounded-md, cards rounded-lg);
 * the brand is dodger blue with a sunny yellow for the loudest call to action.
 */
export default defineAppConfig({
  ui: {
    colors: {
      primary: 'dodger',
      secondary: 'sun',
      neutral: 'slate'
    },
    button: {
      slots: { base: 'font-semibold touch-manipulation' }
    },
    pageCard: {
      slots: { title: 'font-semibold' }
    },
    dashboardPanel: {
      // Room for the student tab bar on phones.
      slots: { body: 'max-lg:pb-24' }
    }
  }
})
