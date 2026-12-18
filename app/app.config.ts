/**
 * Nuxt UI theme, after Makon's look: white surfaces with hairline borders, a vivid violet brand
 * with gradient primary buttons, white secondary buttons with a soft shadow, filled grey inputs
 * and a segmented pill for tabs. One type family (Onest). Colour roles per section live in
 * main.css (`.tone-*`, `.tone-chip`, `.tint-card`).
 */
const press = 'transition-[background-color,box-shadow,color,filter,transform] duration-150 active:scale-[0.98] disabled:scale-100 aria-disabled:scale-100'
const floating = 'shadow-[0_16px_40px_-16px_rgb(40_20_90/0.28)]'
const field = 'ring-0 bg-elevated text-highlighted placeholder:text-dimmed hover:bg-accented/50 focus-visible:bg-default'
const fieldFocus = 'focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary'

export default defineAppConfig({
  ui: {
    colors: {
      primary: 'violet',
      secondary: 'amber',
      success: 'emerald',
      info: 'blue',
      warning: 'orange',
      error: 'rose',
      neutral: 'neutral'
    },

    button: {
      slots: {
        base: `rounded-xl font-semibold touch-manipulation select-none ${press}`
      },
      variants: {
        size: {
          xs: { base: 'px-2.5 py-1 text-xs gap-1 rounded-lg' },
          sm: { base: 'px-3 py-1.5 text-xs gap-1.5 rounded-lg' },
          md: { base: 'px-3.5 py-2 text-sm gap-1.5' },
          lg: { base: 'px-4 py-2.5 text-sm gap-2' },
          xl: { base: 'px-5 py-3 text-base gap-2' }
        }
      },
      compoundVariants: [
        // The violet gradient, as on Makon's primary actions; white text sits on 600 (5.7:1).
        { color: 'primary', variant: 'solid', class: 'text-white bg-linear-to-r from-primary-500 via-primary-600 to-primary-700 hover:brightness-110 active:brightness-95 disabled:brightness-100 aria-disabled:brightness-100 shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_6px_16px_-8px_var(--ui-color-primary-600)] dark:text-white' },
        { color: 'secondary', variant: 'solid', class: 'text-amber-950 bg-secondary-400 hover:bg-secondary-300 active:bg-secondary-400 disabled:bg-secondary-400 aria-disabled:bg-secondary-400 dark:text-amber-950' },
        { color: 'success', variant: 'solid', class: 'text-white bg-success-700 hover:bg-success-800 active:bg-success-800 disabled:bg-success-700 aria-disabled:bg-success-700 dark:text-white' },
        { color: 'error', variant: 'solid', class: 'text-white bg-error-600 hover:bg-error-700 active:bg-error-700 disabled:bg-error-600 aria-disabled:bg-error-600 dark:text-white' },
        { color: 'warning', variant: 'solid', class: 'text-white bg-warning-700 hover:bg-warning-800 active:bg-warning-800 disabled:bg-warning-700 aria-disabled:bg-warning-700 dark:text-white' },
        { color: 'info', variant: 'solid', class: 'text-white bg-info-600 hover:bg-info-700 active:bg-info-700 disabled:bg-info-600 aria-disabled:bg-info-600 dark:text-white' },
        // White buttons with a hairline border and a soft shadow ("See weekly plan").
        { color: 'neutral', variant: 'outline', class: 'ring-1 ring-default bg-default text-highlighted hover:bg-elevated/60 shadow-[0_1px_2px_rgb(16_12_40/0.06)]' },
        { color: 'primary', variant: 'outline', class: 'ring-1 ring-primary/35 bg-default hover:bg-primary/5' },
        { color: 'neutral', variant: 'subtle', class: 'ring-1 ring-default bg-elevated/60' }
      ]
    },

    card: {
      slots: {
        root: 'rounded-2xl',
        header: 'p-4 sm:px-6',
        title: 'font-semibold text-base',
        body: 'p-4 sm:p-6'
      },
      variants: {
        variant: {
          outline: { root: 'ring-1 ring-default bg-default divide-default' },
          subtle: { root: 'bg-elevated/50 ring-1 ring-default' },
          soft: { root: 'bg-elevated/70' }
        }
      }
    },
    pageCard: {
      slots: {
        root: 'rounded-2xl',
        title: 'font-semibold text-highlighted',
        leadingIcon: 'size-6'
      },
      compoundVariants: [
        { variant: 'outline', class: { root: 'ring-1 bg-default' } },
        { variant: 'subtle', class: { root: 'ring-1 bg-elevated/50' } },
        { variant: 'soft', class: { root: 'bg-elevated/70' } }
      ]
    },
    authForm: {
      slots: { title: 'text-2xl font-bold tracking-tight', description: 'text-base', leading: 'mb-2' }
    },
    pageFeature: {
      slots: {
        leading: 'size-11 shrink-0 rounded-xl bg-primary/10',
        leadingIcon: 'size-5',
        title: 'font-semibold'
      },
      variants: {
        orientation: {
          horizontal: { root: 'items-center gap-3.5', leading: 'p-0' },
          vertical: { leading: 'mb-3' }
        }
      }
    },

    // Filled grey fields with no border; the focus ring is violet (as on Makon's search).
    input: {
      slots: { base: 'rounded-xl' },
      variants: {
        size: {
          sm: { base: 'px-3 py-1.5 text-sm/5' },
          md: { base: 'px-3.5 py-2.5 text-[0.95rem]/5' },
          lg: { base: 'px-4 py-3 text-base/5' },
          xl: { base: 'px-4 py-3.5 text-base/6' }
        },
        variant: { outline: field, subtle: field }
      },
      compoundVariants: [
        { color: 'primary', variant: ['outline', 'subtle'], class: fieldFocus }
      ]
    },
    textarea: {
      slots: { base: 'rounded-xl' },
      variants: {
        size: { md: { base: 'px-3.5 py-2.5 text-[0.95rem]/6' } },
        variant: { outline: field, subtle: field }
      },
      compoundVariants: [
        { color: 'primary', variant: ['outline', 'subtle'], class: fieldFocus }
      ]
    },
    inputNumber: {
      slots: { base: 'rounded-xl font-medium' },
      variants: {
        size: { md: { base: 'py-2.5 text-[0.95rem]/5' } },
        variant: { outline: field }
      },
      compoundVariants: [
        { color: 'primary', variant: 'outline', class: fieldFocus }
      ]
    },
    select: {
      slots: {
        base: 'rounded-xl',
        content: `rounded-xl ring-1 ${floating}`,
        item: 'rounded-lg'
      },
      variants: {
        size: { md: { base: 'px-3.5 py-2.5 text-[0.95rem]/5' } },
        variant: { outline: field, subtle: field }
      },
      compoundVariants: [
        { color: 'primary', variant: ['outline', 'subtle'], class: fieldFocus }
      ]
    },
    selectMenu: {
      slots: {
        base: 'rounded-xl',
        content: `rounded-xl ring-1 ${floating}`,
        item: 'rounded-lg'
      },
      variants: {
        size: { md: { base: 'px-3.5 py-2.5 text-[0.95rem]/5' } },
        variant: { outline: field, subtle: field }
      },
      compoundVariants: [
        { color: 'primary', variant: ['outline', 'subtle'], class: fieldFocus }
      ]
    },
    formField: {
      slots: { label: 'font-medium text-highlighted', help: 'mt-1.5 text-muted', error: 'mt-1.5 font-medium' }
    },

    // Tabs as a segmented control: a white pill on a grey track (Makon's SAT / ACT / AP).
    tabs: {
      slots: {
        trigger: 'font-semibold'
      },
      variants: {
        variant: {
          pill: {
            list: 'bg-elevated rounded-xl p-1',
            trigger: 'rounded-lg text-muted hover:data-[state=inactive]:text-highlighted',
            indicator: 'rounded-lg bg-default shadow-[0_1px_3px_rgb(16_12_40/0.12)] ring-1 ring-default'
          }
        }
      },
      compoundVariants: [
        { variant: 'pill', color: ['primary', 'secondary', 'success', 'info', 'warning', 'error', 'neutral'], class: { indicator: 'bg-default', trigger: 'data-[state=active]:text-highlighted' } }
      ]
    },

    badge: {
      slots: { base: 'font-semibold rounded-md' },
      variants: {
        size: {
          md: { base: 'px-2 py-0.5' },
          lg: { base: 'px-2.5 py-1' },
          xl: { base: 'px-3 py-1.5 rounded-lg' }
        }
      }
    },
    chip: {
      slots: { base: 'font-bold ring-2' }
    },
    avatar: {
      slots: { fallback: 'font-semibold' }
    },

    navigationMenu: {
      slots: {
        link: 'font-medium rounded-lg before:rounded-lg',
        linkLeadingIcon: 'size-5',
        childLink: 'rounded-lg before:rounded-lg',
        label: 'text-[0.7rem] font-semibold uppercase tracking-wider'
      }
    },
    dashboardSidebar: {
      slots: { body: 'gap-3' }
    },
    dashboardNavbar: {
      slots: { title: 'font-semibold text-[1.05rem] tracking-tight' }
    },
    dashboardPanel: {
      // Room for the student tab bar on phones.
      slots: { body: 'max-lg:pb-24' }
    },

    modal: {
      slots: {
        overlay: 'bg-ink/50',
        content: 'sm:rounded-2xl ring-1 ring-default shadow-[0_24px_60px_-20px_rgb(40_20_90/0.4)] divide-y-0',
        header: 'pt-6 pb-2 sm:px-7',
        body: 'sm:px-7',
        footer: 'pb-6 sm:px-7',
        title: 'text-lg font-bold tracking-tight'
      }
    },
    slideover: {
      slots: { overlay: 'bg-ink/45', title: 'font-bold' }
    },
    dropdownMenu: {
      slots: {
        content: `rounded-xl ring-1 ${floating}`,
        item: 'before:rounded-lg',
        label: 'font-semibold'
      }
    },
    popover: {
      slots: { content: `rounded-2xl ring-1 ${floating}` }
    },
    tooltip: {
      slots: { content: 'rounded-lg bg-inverted text-inverted ring-0 font-medium h-7 px-2.5' }
    },
    toast: {
      slots: {
        root: `rounded-2xl ring-1 ${floating}`,
        title: 'font-semibold'
      }
    },
    alert: {
      slots: { root: 'rounded-2xl', title: 'font-semibold' }
    },
    empty: {
      slots: { root: 'rounded-2xl', title: 'font-semibold' }
    },

    // Tables sit in a white panel with a hairline border (as on Makon); inside a card, drop it.
    table: {
      slots: {
        root: 'rounded-2xl ring-1 ring-default bg-default',
        th: 'text-xs font-semibold text-muted py-3 bg-elevated/60',
        td: 'text-default',
        separator: 'hidden'
      }
    },
    pagination: {
      slots: { list: 'gap-1.5' }
    },

    progress: {
      slots: { base: 'bg-elevated' }
    },
    switch: {
      slots: { label: 'font-medium' }
    },
    checkbox: {
      slots: { base: 'rounded-md', label: 'font-medium' }
    },
    radioGroup: {
      slots: { label: 'font-medium' },
      compoundVariants: [
        { variant: 'card', class: { item: 'rounded-xl transition-[border-color,background-color]' } }
      ]
    },
    checkboxGroup: {
      compoundVariants: [
        { variant: 'card', class: { item: 'rounded-xl' } }
      ]
    },
    stepper: {
      slots: { title: 'font-semibold' }
    },
    accordion: {
      slots: { label: 'font-semibold text-base', trigger: 'py-4' }
    },
    separator: {
      slots: { label: 'font-medium text-muted' }
    }
  }
})
