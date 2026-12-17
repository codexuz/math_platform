/**
 * Nuxt UI theme. Outside the student app corners stay at Nuxt UI's defaults; inside it (any
 * element under `.game`, see main.css) buttons get a solid lip that presses down, cards a thicker
 * ring and rounder corners. The brand is dodger blue with a sunny yellow for the loudest action.
 */
export default defineAppConfig({
  ui: {
    colors: {
      primary: 'dodger',
      secondary: 'sun',
      neutral: 'slate'
    },
    button: {
      slots: {
        base: 'font-semibold touch-manipulation game:font-extrabold game:rounded-xl game:transition-[transform,box-shadow,background-color] game:duration-75 game:active:translate-y-[3px] game:disabled:translate-y-0'
      },
      compoundVariants: [
        { color: 'primary', variant: 'solid', class: 'game:shadow-[0_4px_0_0_var(--ui-color-primary-700)] game:active:shadow-[0_1px_0_0_var(--ui-color-primary-700)]' },
        { color: 'secondary', variant: 'solid', class: 'game:shadow-[0_4px_0_0_var(--ui-color-secondary-700)] game:active:shadow-[0_1px_0_0_var(--ui-color-secondary-700)]' },
        { color: 'success', variant: 'solid', class: 'game:shadow-[0_4px_0_0_var(--ui-color-success-700)] game:active:shadow-[0_1px_0_0_var(--ui-color-success-700)]' },
        { color: 'info', variant: 'solid', class: 'game:shadow-[0_4px_0_0_var(--ui-color-info-700)] game:active:shadow-[0_1px_0_0_var(--ui-color-info-700)]' },
        { color: 'warning', variant: 'solid', class: 'game:shadow-[0_4px_0_0_var(--ui-color-warning-700)] game:active:shadow-[0_1px_0_0_var(--ui-color-warning-700)]' },
        { color: 'error', variant: 'solid', class: 'game:shadow-[0_4px_0_0_var(--ui-color-error-700)] game:active:shadow-[0_1px_0_0_var(--ui-color-error-700)]' },
        { color: 'neutral', variant: 'solid', class: 'game:shadow-[0_4px_0_0_var(--ui-color-neutral-500)] game:active:shadow-[0_1px_0_0_var(--ui-color-neutral-500)]' },
        { color: 'neutral', variant: 'outline', class: 'game:ring-2 game:shadow-[0_3px_0_0_var(--ui-border-accented)] game:active:shadow-none' },
        { color: 'neutral', variant: 'subtle', class: 'game:ring-2 game:shadow-[0_3px_0_0_var(--ui-border-accented)] game:active:shadow-none' },
        { color: 'primary', variant: 'outline', class: 'game:ring-2 game:shadow-[0_3px_0_0_var(--ui-color-primary-300)] game:active:shadow-none' },
        { variant: 'ghost', class: 'game:active:translate-y-0' },
        { variant: 'link', class: 'game:active:translate-y-0' }
      ]
    },
    card: {
      slots: { root: 'game:rounded-2xl' },
      compoundVariants: [
        { variant: 'outline', class: { root: 'game:ring-2 game:shadow-[0_3px_0_0_var(--ui-border)]' } }
      ]
    },
    pageCard: {
      slots: { root: 'game:rounded-2xl', title: 'font-semibold game:font-extrabold' },
      compoundVariants: [
        { variant: 'outline', class: { root: 'game:ring-2 game:shadow-[0_3px_0_0_var(--ui-border)]' } },
        { variant: 'subtle', class: { root: 'game:ring-2' } }
      ]
    },
    progress: {
      slots: { base: 'game:bg-accented/70', indicator: 'game:shadow-[inset_0_-3px_0_0_rgb(0_0_0/0.12)]' }
    },
    radioGroup: {
      compoundVariants: [
        { variant: 'card', class: { item: 'game:border-2 game:rounded-xl game:shadow-[0_3px_0_0_var(--ui-border)] game:has-data-[state=checked]:shadow-[0_3px_0_0_var(--ui-color-primary-300)] game:font-semibold' } }
      ]
    },
    input: {
      slots: { base: 'game:rounded-xl' }
    },
    badge: {
      slots: { base: 'game:font-bold game:rounded-lg' }
    },
    dashboardPanel: {
      // Room for the student tab bar on phones.
      slots: { body: 'max-lg:pb-24' }
    }
  }
})
